const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ======================= Password analyzer ======================= */
(function () {
  const COMMON = ["password", "passw0rd", "qwerty", "letmein", "welcome", "admin", "login", "iloveyou", "monkey", "dragon", "football", "baseball", "master", "sunshine", "princess", "abc123", "123456", "111111", "000000", "changeme", "secret", "summer", "winter", "company"];
  const WALKS = ["qwerty", "asdfgh", "zxcvbn", "qazwsx", "1qaz2wsx", "12345", "09876"];

  function humanTime(sec) {
    if (sec < 1) return "instantly";
    const units = [["year", 31557600], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
    if (sec > 31557600 * 1e9) return "billions of years+";
    for (const [name, s] of units) {
      if (sec >= s) {
        const v = sec / s;
        const shown = v >= 1e6 ? v.toExponential(1) : Math.floor(v).toLocaleString();
        return `${shown} ${name}${Math.floor(v) === 1 ? "" : "s"}`;
      }
    }
    return "instantly";
  }

  function hasSequence(pw) {
    const s = pw.toLowerCase();
    for (let i = 0; i < s.length - 3; i++) {
      const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2), d = s.charCodeAt(i + 3);
      if (b - a === 1 && c - b === 1 && d - c === 1) return true;
      if (a - b === 1 && b - c === 1 && c - d === 1) return true;
    }
    return false;
  }

  function analyze(pw) {
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/\d/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
    let bits = pw.length * Math.log2(pool || 1);
    const tips = [];
    const lower = pw.toLowerCase();

    if (pw.length < 12) { tips.push(["high", "Use at least 12 characters. Longer is better than complex."]); }
    if (COMMON.some((w) => lower.includes(w))) { bits *= 0.45; tips.push(["high", "Contains a very common word or pattern that attackers try first."]); }
    if (WALKS.some((w) => lower.includes(w))) { bits *= 0.5; tips.push(["high", "Contains a keyboard pattern such as qwerty or 12345."]); }
    if (/(.)\1{2,}/.test(pw)) { bits *= 0.75; tips.push(["med", "Repeats the same character several times."]); }
    if (hasSequence(pw)) { bits *= 0.8; tips.push(["med", "Contains a sequence such as abcd or 4321."]); }
    if (/^[a-zA-Z]+$/.test(pw)) tips.push(["med", "Only letters. Mix in numbers or symbols, or use a longer passphrase."]);
    if (/^\d+$/.test(pw)) { bits *= 0.6; tips.push(["high", "Only digits. Easy to guess exhaustively."]); }
    if (/(19|20)\d{2}$/.test(pw)) { tips.push(["med", "Ends with a year, a very common habit."]); }

    bits = Math.max(0, bits);
    const seconds = Math.pow(2, bits) / 2 / 1e10;
    return { bits, seconds, tips };
  }

  function level(bits) {
    if (bits < 28) return ["Very weak", "var(--bad)", 12];
    if (bits < 40) return ["Weak", "var(--bad)", 30];
    if (bits < 60) return ["Fair", "var(--warn)", 55];
    if (bits < 80) return ["Strong", "var(--cyan)", 78];
    return ["Excellent", "var(--good)", 100];
  }

  const input = $("pwInput");
  function render() {
    const pw = input.value;
    $("pwLen").textContent = pw.length;
    if (!pw) {
      $("pwMeter").style.width = "0"; $("pwLabel").textContent = "Enter a password";
      $("pwLabel").style.color = ""; $("pwBits").textContent = "0"; $("pwTime").textContent = "-"; $("pwTips").innerHTML = "";
      return;
    }
    const r = analyze(pw);
    const [label, color, width] = level(r.bits);
    $("pwMeter").style.width = width + "%";
    $("pwMeter").style.background = color;
    $("pwLabel").textContent = label;
    $("pwLabel").style.color = color;
    $("pwBits").textContent = Math.round(r.bits);
    $("pwTime").textContent = humanTime(r.seconds);
    $("pwTips").innerHTML = r.tips.length
      ? r.tips.map(([sev, t]) => `<div class="flag ${sev}">${esc(t)}</div>`).join("")
      : `<div class="flag ok">No obvious weaknesses found. Still use a unique password for every account.</div>`;
  }
  input.addEventListener("input", render);
  $("pwToggle").addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    $("pwToggle").textContent = show ? "Hide" : "Show";
  });
})();

/* ======================= Password generator ======================= */
(function () {
  const sets = {
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    num: "0123456789",
    sym: "!@#$%^&*()-_=+[]{};:,.?/"
  };
  const AMBIGUOUS = /[O0lI1|]/g;

  function randInt(max) {
    // Unbiased random integer in [0, max) using rejection sampling
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function generate() {
    const len = Number($("genLen").value);
    const picks = [];
    if ($("optLower").checked) picks.push("lower");
    if ($("optUpper").checked) picks.push("upper");
    if ($("optNum").checked) picks.push("num");
    if ($("optSym").checked) picks.push("sym");
    if (!picks.length) { $("genOut").textContent = "Select at least one character type."; $("genBits").textContent = ""; return; }

    const clean = (s) => ($("optAmb").checked ? s.replace(AMBIGUOUS, "") : s);
    const pools = picks.map((k) => clean(sets[k]));
    const all = pools.join("");
    const chars = [];
    // Guarantee one character from each selected set
    pools.forEach((p) => { if (chars.length < len) chars.push(p[randInt(p.length)]); });
    while (chars.length < len) chars.push(all[randInt(all.length)]);
    // Fisher-Yates shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    $("genOut").textContent = chars.join("");
    $("genBits").textContent = `Approximately ${Math.round(len * Math.log2(all.length))} bits of entropy.`;
    $("copyMsg").textContent = "";
  }

  $("genLen").addEventListener("input", () => { $("genLenOut").textContent = $("genLen").value; generate(); });
  ["optLower", "optUpper", "optNum", "optSym", "optAmb"].forEach((id) => $(id).addEventListener("change", generate));
  $("genBtn").addEventListener("click", generate);
  $("copyBtn").addEventListener("click", async () => {
    const text = $("genOut").textContent;
    try {
      await navigator.clipboard.writeText(text);
      $("copyMsg").textContent = "Copied!";
    } catch (e) {
      const range = document.createRange();
      range.selectNodeContents($("genOut"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      $("copyMsg").textContent = "Press Ctrl/Cmd+C to copy.";
    }
  });
  generate();
})();

/* ======================= Hash calculator ======================= */
(function () {
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  async function run() {
    const text = $("hashIn").value;
    if (!text) { ["h256", "h384", "h512"].forEach((id) => ($(id).textContent = "-")); return; }
    if (!(window.crypto && crypto.subtle)) {
      ["h256", "h384", "h512"].forEach((id) => ($(id).textContent = "Not supported (needs HTTPS or localhost)"));
      return;
    }
    const data = new TextEncoder().encode(text);
    $("h256").textContent = hex(await crypto.subtle.digest("SHA-256", data));
    $("h384").textContent = hex(await crypto.subtle.digest("SHA-384", data));
    $("h512").textContent = hex(await crypto.subtle.digest("SHA-512", data));
  }
  $("hashIn").addEventListener("input", run);
})();

/* ======================= Phishing link checker ======================= */
(function () {
  const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly", "cutt.ly"];
  const RISKY_TLDS = ["zip", "mov", "top", "xyz", "click", "country", "gq", "tk", "ml", "cf", "work", "support", "rest", "icu"];
  const KEYWORDS = ["login", "signin", "verify", "secure", "account", "update", "confirm", "banking", "password", "wallet", "invoice", "payment", "suspend", "unlock"];
  const BRANDS = ["paypal", "microsoft", "office365", "apple", "google", "amazon", "netflix", "facebook", "instagram", "dhl", "fedex", "whatsapp", "linkedin", "dropbox"];

  function check(raw) {
    let input = raw.trim();
    if (!input) return null;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) input = "https://" + input;
    let u;
    try { u = new URL(input); } catch (e) { return { error: "That does not look like a valid link." }; }

    const flags = [];
    const add = (sev, text, pts) => flags.push({ sev, text, pts });
    const host = u.hostname.toLowerCase();
    const labels = host.split(".");
    const tld = labels[labels.length - 1];
    const registrable = labels.slice(-2).join(".");

    if (u.protocol !== "https:") add("med", "Link does not use HTTPS, so traffic is not encrypted.", 2);
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || /^\[.*\]$/.test(host)) add("high", "Uses a raw IP address instead of a domain name.", 4);
    if (u.username || u.password || input.includes("@")) add("high", "Contains an @ or credentials in the address, a trick used to disguise the real destination.", 4);
    if (host.includes("xn--")) add("high", "Uses punycode (xn--), which can disguise look-alike characters from other alphabets.", 4);
    if (SHORTENERS.includes(host)) add("med", "A link shortener hides the real destination.", 2);
    if (RISKY_TLDS.includes(tld)) add("med", `The .${tld} ending is frequently abused in scams.`, 2);
    if (labels.length > 4) add("med", "Unusually many subdomains, often used to push the real domain out of sight.", 2);
    if ((host.match(/-/g) || []).length >= 3) add("med", "Many hyphens in the domain name.", 1);
    if (/\d{4,}/.test(host)) add("med", "Long runs of digits in the domain.", 1);
    if (input.length > 100) add("med", "Very long address.", 1);
    if (/%[0-9a-f]{2}/i.test(u.pathname + u.search) && (u.pathname + u.search).match(/%[0-9a-f]{2}/gi).length > 4) add("med", "Heavy use of encoded characters in the path.", 1);

    const kw = KEYWORDS.filter((k) => (host + u.pathname).toLowerCase().includes(k));
    if (kw.length) add("med", `Contains sensitive-action words: ${kw.slice(0, 4).join(", ")}.`, 1);

    const brand = BRANDS.find((b) => host.includes(b));
    if (brand) {
      const official = registrable.startsWith(brand + ".") || host === brand + ".com";
      if (!official) add("high", `Mentions "${brand}" but the main domain is "${registrable}". Look-alike domains are a classic phishing tactic.`, 4);
    }

    const score = flags.reduce((a, f) => a + f.pts, 0);
    return { host, registrable, flags, score };
  }

  function show() {
    const out = $("urlResult");
    const r = check($("urlIn").value);
    if (!r) { out.innerHTML = ""; return; }
    if (r.error) { out.innerHTML = `<div class="flag high" style="margin-top:1rem">${esc(r.error)}</div>`; return; }

    let verdict, cls;
    if (r.score >= 5) { verdict = "High risk. Do not open this link or enter any information."; cls = "high"; }
    else if (r.score >= 2) { verdict = "Suspicious. Verify through another channel before trusting it."; cls = "med"; }
    else { verdict = "No obvious red flags in the address, but that does not guarantee it is safe."; cls = "ok"; }

    out.innerHTML = `
      <div class="flags">
        <div class="flag ${cls}"><strong>${esc(verdict)}</strong><br><span class="note">Domain analysed: ${esc(r.registrable)} (host: ${esc(r.host)})</span></div>
        ${r.flags.map((f) => `<div class="flag ${f.sev}">${esc(f.text)}</div>`).join("")}
      </div>`;
  }

  $("urlBtn").addEventListener("click", show);
  $("urlIn").addEventListener("keydown", (e) => { if (e.key === "Enter") show(); });
})();
