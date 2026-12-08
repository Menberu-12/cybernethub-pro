// ---------- Rotating headline ----------
(function () {
  const el = document.getElementById("rotator");
  if (!el) return;
  const words = ["finds the gap.", "exploits your weakness.", "gets a head start."];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { el.textContent = words[0]; return; }
  let w = 0, c = 0, deleting = false;
  function tick() {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (!deleting && c < word.length) { c++; return setTimeout(tick, 70); }
    if (!deleting) { deleting = true; return setTimeout(tick, 1800); }
    if (c > 0) { c--; return setTimeout(tick, 35); }
    deleting = false; w = (w + 1) % words.length; setTimeout(tick, 350);
  }
  tick();
})();

// ---------- Animated network background ----------
(function () {
  const canvas = document.getElementById("netCanvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let w, h, nodes, raf, color = "0,200,255";

  function readColor() {
    color = document.documentElement.dataset.theme === "light" ? "11,95,214" : "0,200,255";
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(80, Math.floor((w * h) / 15000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4
    }));
  }
  const mouse = { x: -999, y: -999 };
  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; });

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(${color},${(1 - d / 140) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      }
      const dm = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
      if (dm < 170) {
        ctx.strokeStyle = `rgba(${color},${(1 - dm / 170) * 0.7})`;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    ctx.fillStyle = `rgb(${color})`;
    for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 2, 0, Math.PI * 2); ctx.fill(); }
    raf = requestAnimationFrame(frame);
  }

  readColor(); resize(); frame();
  window.addEventListener("resize", resize);
  document.addEventListener("themechange", readColor);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf); else frame();
  });
})();

// ---------- Threat explorer ----------
(function () {
  const tabsEl = document.getElementById("threatTabs");
  const panel = document.getElementById("threatPanel");
  if (!tabsEl || !panel) return;

  const THREATS = [
    {
      name: "Phishing",
      how: "Attackers send convincing emails, texts or calls that trick staff into revealing passwords, approving fake logins or opening malware. Modern campaigns are tailored to the company and often bypass basic filters.",
      signs: ["Urgent requests for payment or credentials", "Look-alike domains and spoofed senders", "Unexpected MFA prompts", "Attachments or links from unfamiliar contacts"],
      help: "Phishing simulations, email security review (SPF, DKIM, DMARC), phishing-resistant MFA guidance, and practical staff training."
    },
    {
      name: "Ransomware",
      how: "Criminals gain access, move through the network, steal data and encrypt systems, then demand payment. Weak backups, flat networks and unpatched systems make recovery far harder.",
      signs: ["Unusual admin activity out of hours", "Security tools disabled", "Large outbound data transfers", "Backups deleted or unreachable"],
      help: "Resilience assessment, backup and recovery testing, network segmentation advice, tabletop exercises and incident response planning."
    },
    {
      name: "Web & API attacks",
      how: "Flaws such as broken access control, injection and insecure APIs let attackers read or change data they should never reach. Fast release cycles can introduce new gaps all the time.",
      signs: ["Unexpected errors in application logs", "Users seeing other users' data", "Abnormal API request patterns", "Unreviewed third-party libraries"],
      help: "Penetration testing against OWASP Top 10 and API Security Top 10, secure code review and remediation re-testing."
    },
    {
      name: "Cloud misconfiguration",
      how: "Public storage buckets, over-permissive roles and exposed management ports are among the most common causes of cloud data exposure, and they are often easy to fix once found.",
      signs: ["Resources open to the whole internet", "Shared or long-lived access keys", "No logging or alerting enabled", "Inconsistent environments"],
      help: "Cloud configuration reviews for AWS, Azure and Google Cloud, identity and access design, and baseline hardening."
    },
    {
      name: "Insider & access risk",
      how: "Staff, contractors or compromised accounts with more access than they need can cause accidental or deliberate damage. Leavers whose access is never removed are another common gap.",
      signs: ["Accounts that are never reviewed", "Shared admin credentials", "Access that outlives the role", "No audit trail of sensitive actions"],
      help: "Access reviews, least-privilege design, joiner-mover-leaver processes and monitoring recommendations."
    },
    {
      name: "Supply chain",
      how: "A trusted vendor or software dependency is compromised and the attacker reaches you through it. Your security is only as strong as the services you rely on.",
      signs: ["Vendors with broad access to your systems", "Unpinned or unmaintained dependencies", "No vendor security review", "Unclear data-sharing agreements"],
      help: "Third-party risk assessments, vendor questionnaires, dependency review and contractual security requirements."
    }
  ];

  const list = (a) => `<ul>${a.map((s) => `<li>${s}</li>`).join("")}</ul>`;
  function show(i) {
    const t = THREATS[i];
    panel.innerHTML = `
      <div><h4>How it happens</h4><p>${t.how}</p></div>
      <div><h4>Warning signs</h4>${list(t.signs)}</div>
      <div><h4>How we help</h4><p>${t.help}</p><a class="more" href="services.html">See related services →</a></div>`;
    panel.setAttribute("aria-labelledby", "tab-" + i);
    tabsEl.querySelectorAll(".tab").forEach((b, idx) => b.setAttribute("aria-selected", String(idx === i)));
  }

  tabsEl.innerHTML = THREATS.map((t, i) => `<button class="tab" role="tab" id="tab-${i}" aria-selected="false" data-i="${i}">${t.name}</button>`).join("");
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (b) show(Number(b.dataset.i));
  });
  tabsEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = [...tabsEl.querySelectorAll(".tab")];
    const cur = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    const next = (cur + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    show(next); tabs[next].focus();
  });
  show(0);
})();
