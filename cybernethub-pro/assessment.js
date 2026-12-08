(function () {
  const DOMAINS = [
    { name: "Governance & Risk", short: "Governance", recs: [
      "Create a short, approved information security policy and review it yearly.",
      "Keep a risk register: list top risks, owners and treatment decisions.",
      "Assign a named person accountable for security, even if part-time."
    ]},
    { name: "Access Control", short: "Access", recs: [
      "Enforce multi-factor authentication on email, VPN, admin and cloud accounts, preferring phishing-resistant methods.",
      "Review who has access to what at least twice a year and remove unused accounts.",
      "Separate admin accounts from daily accounts and use a password manager."
    ]},
    { name: "Data Protection", short: "Data", recs: [
      "Identify your most sensitive data and where it lives.",
      "Encrypt sensitive data at rest and in transit, and protect laptops with disk encryption.",
      "Follow the 3-2-1 backup rule and test restores regularly."
    ]},
    { name: "Network & Endpoint", short: "Network", recs: [
      "Patch operating systems and internet-facing software on a defined schedule.",
      "Deploy managed endpoint protection on every device and monitor alerts.",
      "Segment networks so one compromised device cannot reach everything."
    ]},
    { name: "Cloud & Applications", short: "Cloud/Apps", recs: [
      "Review cloud configurations against CIS Benchmarks and remove public exposure you do not need.",
      "Run regular security testing on web apps and APIs, especially before major releases.",
      "Scan dependencies for known vulnerabilities and keep them updated."
    ]},
    { name: "Incident Readiness", short: "Incident", recs: [
      "Write a one-page incident response plan with contacts, roles and first steps.",
      "Turn on and centrally retain logs for key systems so investigations are possible.",
      "Run a tabletop exercise at least once a year."
    ]},
    { name: "People & Awareness", short: "People", recs: [
      "Provide security awareness training at onboarding and at least annually.",
      "Run phishing simulations and make reporting suspicious messages easy and blame-free.",
      "Brief leadership on current threats and your top risks."
    ]}
  ];

  // d = domain index; options scored 0..3 in order
  const QUESTIONS = [
    { d: 0, q: "Does your organization have a written, approved security policy?", o: ["No policy exists", "Informal or outdated documents", "A policy exists but is rarely reviewed", "Approved policy, reviewed at least yearly"] },
    { d: 0, q: "How are cybersecurity risks identified and tracked?", o: ["They are not formally tracked", "Handled ad hoc when issues arise", "A risk list exists, updated occasionally", "A maintained risk register with owners and reviews"] },
    { d: 1, q: "Where is multi-factor authentication (MFA) enforced?", o: ["Nowhere", "Only for a few users", "Email and remote access", "All admin, remote, email and cloud accounts"] },
    { d: 1, q: "How often are user accounts and permissions reviewed?", o: ["Never", "Only when someone reports a problem", "Once a year", "At least twice a year, with leavers removed promptly"] },
    { d: 2, q: "How is sensitive data protected?", o: ["No specific protection", "Some files are password protected", "Encryption on some systems", "Classified data, encrypted at rest and in transit"] },
    { d: 2, q: "How reliable are your backups?", o: ["No regular backups", "Backups exist but are never tested", "Regular backups, occasionally tested", "Offline or immutable copies with tested restores"] },
    { d: 3, q: "How quickly are security patches applied?", o: ["No patching process", "Whenever convenient", "Within a few months", "Defined schedule, critical fixes within days"] },
    { d: 3, q: "What endpoint and network protection is in place?", o: ["Basic or consumer antivirus only", "Antivirus plus a firewall", "Managed endpoint protection", "Managed detection with segmentation and monitoring"] },
    { d: 4, q: "How are your cloud environments reviewed for misconfiguration?", o: ["Never reviewed", "Reviewed when something breaks", "Occasional manual reviews", "Regular reviews against a benchmark, with automated checks"] },
    { d: 4, q: "How often are your web apps and APIs security tested?", o: ["Never", "Only after an incident", "Annually", "Before major releases and at least annually"] },
    { d: 5, q: "Do you have an incident response plan?", o: ["No plan", "We would improvise", "A plan exists but has not been practised", "Documented plan with roles, practised in exercises"] },
    { d: 5, q: "How are security logs handled?", o: ["Not collected", "Stored locally on each system", "Collected for some key systems", "Centralised, retained and monitored with alerts"] },
    { d: 6, q: "How often do staff receive security awareness training?", o: ["Never", "Only at onboarding", "Occasionally", "Onboarding plus regular role-based training"] },
    { d: 6, q: "How do you test and encourage reporting of phishing?", o: ["We do not", "Staff are told to be careful", "Occasional reminders", "Simulations with an easy, blame-free reporting process"] }
  ];

  const $ = (id) => document.getElementById(id);
  const answers = new Array(QUESTIONS.length).fill(null);
  let idx = 0;

  const quiz = $("quiz"), results = $("results");
  const nextBtn = $("nextBtn"), prevBtn = $("prevBtn");

  function renderQuestion() {
    const q = QUESTIONS[idx];
    $("qDomain").textContent = DOMAINS[q.d].name;
    $("qCount").textContent = `Question ${idx + 1} of ${QUESTIONS.length}`;
    $("qText").textContent = q.q;
    const pct = (idx / QUESTIONS.length) * 100;
    $("progressBar").style.width = pct + "%";
    $("progressWrap").setAttribute("aria-valuenow", Math.round(pct));

    $("options").innerHTML = q.o.map((text, i) => `
      <label class="option ${answers[idx] === i ? "selected" : ""}">
        <input type="radio" name="opt" value="${i}" ${answers[idx] === i ? "checked" : ""}>
        <span>${text}</span>
      </label>`).join("");

    prevBtn.style.visibility = idx === 0 ? "hidden" : "visible";
    nextBtn.disabled = answers[idx] === null;
    nextBtn.textContent = idx === QUESTIONS.length - 1 ? "See my results" : "Next →";
  }

  $("options").addEventListener("change", (e) => {
    if (e.target.name !== "opt") return;
    answers[idx] = Number(e.target.value);
    $("options").querySelectorAll(".option").forEach((l) => l.classList.remove("selected"));
    e.target.closest(".option").classList.add("selected");
    nextBtn.disabled = false;
  });

  nextBtn.addEventListener("click", () => {
    if (answers[idx] === null) return;
    if (idx < QUESTIONS.length - 1) { idx++; renderQuestion(); }
    else showResults();
  });
  prevBtn.addEventListener("click", () => { if (idx > 0) { idx--; renderQuestion(); } });

  // ----- Scoring -----
  function compute() {
    const sums = DOMAINS.map(() => 0), max = DOMAINS.map(() => 0);
    QUESTIONS.forEach((q, i) => { sums[q.d] += answers[i]; max[q.d] += 3; });
    const pct = sums.map((s, i) => Math.round((s / max[i]) * 100));
    const total = Math.round(sums.reduce((a, b) => a + b, 0) / max.reduce((a, b) => a + b, 0) * 100);
    return { pct, total };
  }

  function levelFor(score) {
    if (score >= 80) return { label: "Strong", color: "var(--good)", text: "Solid foundations. Focus on continuous testing, monitoring and keeping controls current." };
    if (score >= 60) return { label: "Good", color: "var(--cyan)", text: "A reasonable base with some gaps. Closing the weakest domains will noticeably reduce risk." };
    if (score >= 40) return { label: "Developing", color: "var(--warn)", text: "Important controls are missing or inconsistent. A prioritised plan would help you improve quickly." };
    return { label: "At risk", color: "var(--bad)", text: "Significant exposure. Prioritise the basics: MFA, backups, patching and an incident plan." };
  }

  const barColor = (p) => (p >= 80 ? "var(--good)" : p >= 60 ? "var(--cyan)" : p >= 40 ? "var(--warn)" : "var(--bad)");

  function showResults() {
    const { pct, total } = compute();
    quiz.hidden = true;
    results.hidden = false;

    const lv = levelFor(total);
    $("scoreNum").textContent = total;
    $("scoreNum").style.color = lv.color;
    const badge = $("scoreLevel");
    badge.textContent = lv.label;
    badge.style.color = lv.color;
    $("scoreText").textContent = lv.text;

    $("bars").innerHTML = DOMAINS.map((d, i) => `
      <div class="bar-row">
        <span>${d.name}</span>
        <div class="bar"><i style="width:${pct[i]}%;background:${barColor(pct[i])}"></i></div>
        <b>${pct[i]}%</b>
      </div>`).join("");

    const order = pct.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p);
    const weak = order.filter((o) => o.p < 80).slice(0, 4);
    $("recs").innerHTML = weak.length
      ? weak.map(({ p, i }) => `
        <div class="rec" style="border-left-color:${barColor(p)}">
          <h4><span>${DOMAINS[i].name}</span><span>${p}%</span></h4>
          <ul>${DOMAINS[i].recs.map((r) => `<li>${r}</li>`).join("")}</ul>
        </div>`).join("")
      : `<div class="rec" style="border-left-color:var(--good)"><h4>Excellent</h4><p>All domains scored 80% or higher. Keep validating with independent testing.</p></div>`;

    const weakest = DOMAINS[order[0].i].name;
    $("expertLink").href = `contact.html?topic=assessment&score=${total}&weak=${encodeURIComponent(weakest)}`;

    drawRadar(pct);
    window.scrollTo({ top: 0, behavior: "smooth" });
    lastPct = pct;
  }

  // ----- Radar chart -----
  let lastPct = null;
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function drawRadar(pct) {
    const canvas = $("radar");
    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(canvas.clientWidth || 420, 420);
    canvas.width = size * dpr; canvas.height = size * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2, R = size / 2 - 52, n = DOMAINS.length;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const border = cssVar("--border"), muted = cssVar("--muted"), cyan = cssVar("--cyan");

    ctx.lineWidth = 1; ctx.strokeStyle = border;
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const r = (R * ring) / 4;
        const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))); ctx.stroke();
    }

    ctx.beginPath();
    pct.forEach((p, i) => {
      const r = (R * p) / 100;
      const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(0,170,255,0.25)"; ctx.fill();
    ctx.strokeStyle = cyan; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.fillStyle = cyan;
    pct.forEach((p, i) => {
      const r = (R * p) / 100;
      ctx.beginPath(); ctx.arc(cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i)), 4, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = muted; ctx.font = "600 12px system-ui, sans-serif"; ctx.textBaseline = "middle";
    DOMAINS.forEach((d, i) => {
      const lx = cx + (R + 28) * Math.cos(ang(i)), ly = cy + (R + 28) * Math.sin(ang(i));
      const c = Math.cos(ang(i));
      ctx.textAlign = Math.abs(c) < 0.2 ? "center" : c > 0 ? "left" : "right";
      ctx.fillText(d.short, lx + (Math.abs(c) < 0.2 ? 0 : c > 0 ? -14 : 14), ly);
    });
  }

  document.addEventListener("themechange", () => { if (lastPct) drawRadar(lastPct); });
  window.addEventListener("resize", () => { if (lastPct && !results.hidden) drawRadar(lastPct); });

  $("printBtn").addEventListener("click", () => window.print());
  $("retakeBtn").addEventListener("click", () => {
    answers.fill(null); idx = 0; lastPct = null;
    results.hidden = true; quiz.hidden = false;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  renderQuestion();
})();
