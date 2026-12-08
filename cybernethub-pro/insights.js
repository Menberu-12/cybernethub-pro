(function () {
  const ARTICLES = [
    {
      id: "mfa", title: "Why MFA Is Your Highest-Value Security Control", cat: "Access", date: "2026-11-24", read: 5,
      summary: "Most account takeovers are stopped by one control. Here is how to roll it out well.",
      body: [
        "Stolen passwords remain one of the most common ways attackers get in. Multi-factor authentication (MFA) adds a second proof of identity, so a leaked password alone is no longer enough.",
        "## Not all MFA is equal",
        "- SMS codes are better than nothing but can be intercepted or socially engineered.",
        "- Authenticator apps are stronger and widely supported.",
        "- Hardware keys and passkeys resist phishing and are the best option for admins and high-risk users.",
        "## Where to start",
        "- Email and identity providers, because they reset everything else.",
        "- Administrator and privileged accounts.",
        "- Remote access, VPN and cloud consoles.",
        "- Finance and HR systems.",
        "## Avoid common mistakes",
        "Plan account recovery carefully, provide backup methods, and watch for MFA fatigue attacks where users are bombarded with prompts until they approve one. Number matching and phishing-resistant methods reduce this risk."
      ]
    },
    {
      id: "ransomware", title: "Ransomware Readiness: A Practical Checklist", cat: "Incident", date: "2026-11-10", read: 7,
      summary: "You cannot prevent every attack, but you can make sure one does not end your business.",
      body: [
        "Ransomware groups succeed when organizations cannot recover without paying. The best defence is making recovery fast and reliable.",
        "## Backups that survive an attack",
        "- Keep at least one copy offline or immutable.",
        "- Separate backup credentials from your normal admin accounts.",
        "- Test restores on a schedule and time them.",
        "## Reduce the blast radius",
        "- Segment networks so one infected machine cannot reach everything.",
        "- Remove local admin rights where they are not needed.",
        "- Patch internet-facing systems quickly.",
        "## Be ready to respond",
        "- Write down who decides what in the first hour.",
        "- Keep offline copies of contact lists and your response plan.",
        "- Practise with a tabletop exercise so the first time is not during a real crisis.",
        "## Know your legal duties",
        "Many regions require breach notification within set deadlines. Know your obligations before an incident, not during one."
      ]
    },
    {
      id: "cloud", title: "Five Cloud Misconfigurations We See Again and Again", cat: "Cloud", date: "2026-10-28", read: 6,
      summary: "Most cloud breaches come from simple settings, not sophisticated hacking.",
      body: [
        "The cloud is secure by design, but it is secure by default only in some places. Your configuration choices decide the rest.",
        "## The usual suspects",
        "- Storage exposed to the whole internet.",
        "- Over-permissive roles, such as wildcard permissions for convenience.",
        "- Long-lived access keys stored in code or shared between people.",
        "- Management ports open to the world.",
        "- Logging and alerting switched off, so nobody notices misuse.",
        "## How to stay on top of it",
        "Use a recognised baseline such as the CIS Benchmarks, enable provider security tooling, review permissions regularly, and define infrastructure as code so changes can be reviewed before they go live."
      ]
    },
    {
      id: "phishing", title: "Beyond Awareness: Building a Phishing-Resilient Team", cat: "People", date: "2026-10-12", read: 5,
      summary: "Training alone is not enough. Combine people, process and technology.",
      body: [
        "Phishing works because it targets people, not technology. Reducing risk means making the safe action the easy action.",
        "## Make reporting effortless",
        "A one-click report button and a fast, friendly response encourage staff to speak up. Never punish people for reporting or even for clicking.",
        "## Support people with technology",
        "- Configure SPF, DKIM and DMARC to make spoofing your domain harder.",
        "- Use phishing-resistant MFA so stolen passwords are less useful.",
        "- Filter and sandbox risky attachments and links.",
        "## Train in context",
        "Short, regular sessions and realistic simulations beat a long annual presentation. Tailor examples to each team, such as invoice fraud for finance and fake candidates for HR."
      ]
    },
    {
      id: "iso27001", title: "ISO 27001 for Growing Companies: Where to Begin", cat: "Compliance", date: "2026-09-30", read: 8,
      summary: "Certification is a project, not a paperwork exercise. Start with scope and risk.",
      body: [
        "ISO/IEC 27001 is a framework for running an information security management system (ISMS). Customers increasingly ask for it, but its real value is a structured way to manage risk.",
        "## First steps",
        "- Define the scope: which services, locations and data are covered.",
        "- Get leadership commitment and name an owner.",
        "- Run a gap analysis against the standard.",
        "## Core building blocks",
        "- A risk assessment and treatment plan.",
        "- A Statement of Applicability listing which controls you use and why.",
        "- Policies, procedures and evidence that you follow them.",
        "- Internal audits and management reviews.",
        "## Tips",
        "Reuse what you already do, keep documents short and useful, and treat the audit as a chance to improve, not just to pass."
      ]
    },
    {
      id: "pentest", title: "What to Expect from a Penetration Test", cat: "Testing", date: "2026-09-15", read: 6,
      summary: "A short guide to scoping, running and acting on a penetration test.",
      body: [
        "A penetration test is a controlled, authorised attempt to break into your systems so you can fix weaknesses before real attackers find them.",
        "## Before the test",
        "- Agree scope, objectives and rules of engagement in writing.",
        "- Decide whether to test production or a staging copy.",
        "- Name contacts on both sides in case something unexpected happens.",
        "## During the test",
        "Testers combine automated tools with manual techniques. Critical findings should be reported immediately rather than waiting for the final report.",
        "## After the test",
        "- Read the executive summary first, then the detailed findings.",
        "- Fix issues in order of risk and effort.",
        "- Request a re-test to confirm fixes work.",
        "## How often?",
        "At least annually, and after major changes such as new applications, big releases or infrastructure migrations."
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  let cat = "All";
  const cats = ["All", ...new Set(ARTICLES.map((a) => a.cat))];
  $("chips").innerHTML = cats.map((c) => `<button class="chip ${c === "All" ? "active" : ""}" data-c="${c}">${c}</button>`).join("");

  function render() {
    const q = $("search").value.trim().toLowerCase();
    const list = ARTICLES
      .filter((a) => cat === "All" || a.cat === cat)
      .filter((a) => !q || (a.title + " " + a.summary + " " + a.cat).toLowerCase().includes(q))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    $("grid").innerHTML = list.map((a) => `
      <button class="card hover post-card" data-id="${a.id}">
        <span class="badge">${esc(a.cat)}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary)}</p>
        <span class="meta">${fmt(a.date)} · ${a.read} min read</span>
      </button>`).join("");
    $("empty").style.display = list.length ? "none" : "block";
    $("grid").querySelectorAll(".card").forEach((c) => c.classList.add("show"));
  }

  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    cat = b.dataset.c;
    $("chips").querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
    render();
  });
  $("search").addEventListener("input", render);

  // ----- Modal reader -----
  let lastFocus = null;
  function bodyHTML(lines) {
    let html = "", inList = false;
    for (const l of lines) {
      if (l.startsWith("- ")) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += `<li>${esc(l.slice(2))}</li>`;
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        html += l.startsWith("## ") ? `<h3>${esc(l.slice(3))}</h3>` : `<p>${esc(l)}</p>`;
      }
    }
    return html + (inList ? "</ul>" : "");
  }

  function open(id) {
    const a = ARTICLES.find((x) => x.id === id);
    if (!a) return;
    lastFocus = document.activeElement;
    $("mCat").textContent = a.cat;
    $("mTitle").textContent = a.title;
    $("mMeta").textContent = `${fmt(a.date)} · ${a.read} min read`;
    $("mBody").innerHTML = bodyHTML(a.body);
    $("modal").classList.add("open");
    document.body.style.overflow = "hidden";
    $("mClose").focus();
    history.replaceState(null, "", "#" + id);
  }
  function close() {
    $("modal").classList.remove("open");
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname);
    if (lastFocus) lastFocus.focus();
  }

  $("grid").addEventListener("click", (e) => {
    const c = e.target.closest(".post-card");
    if (c) open(c.dataset.id);
  });
  $("mClose").addEventListener("click", close);
  $("modal").addEventListener("click", (e) => { if (e.target === $("modal")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("modal").classList.contains("open")) close(); });

  render();
  if (location.hash) open(location.hash.slice(1));
})();
