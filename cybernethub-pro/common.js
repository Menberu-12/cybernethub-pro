// Shared behaviour: header/footer injection, theme, nav, scroll reveal, back-to-top.
(function () {
  const page = location.pathname.split("/").pop() || "index.html";

  const NAV = [
    ["index.html", "Home"],
    ["services.html", "Services"],
    ["assessment.html", "Risk Assessment"],
    ["tools.html", "Free Tools"],
    ["insights.html", "Insights"]
  ];

  function logo(id, size) {
    return `
    <svg viewBox="0 0 190 200" width="${size}" height="${Math.round(size * 1.05)}" aria-hidden="true">
      <defs>
        <linearGradient id="s${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14407A"/><stop offset="1" stop-color="#0B2A52"/></linearGradient>
        <linearGradient id="n${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00E0FF"/><stop offset="1" stop-color="#0090FF"/></linearGradient>
      </defs>
      <path d="M95 8 L165 34 V98 C165 144 134 174 95 190 C56 174 25 144 25 98 V34 Z" fill="url(#s${id})" stroke="#00B8E6" stroke-width="3"/>
      <g stroke="url(#n${id})" stroke-width="4" stroke-linecap="round">
        <line x1="95" y1="100" x2="95" y2="58"/><line x1="95" y1="100" x2="133" y2="122"/><line x1="95" y1="100" x2="57" y2="122"/>
      </g>
      <circle cx="95" cy="100" r="13" fill="url(#n${id})"/><circle cx="95" cy="100" r="5.5" fill="#071426"/>
      <circle cx="95" cy="58" r="8" fill="#00E0FF"/><circle cx="133" cy="122" r="8" fill="#00E0FF"/><circle cx="57" cy="122" r="8" fill="#00E0FF"/>
    </svg>`;
  }

  // ----- Header -----
  const header = document.getElementById("siteHeader");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container nav">
        <a href="index.html" class="brand" aria-label="CyberNetHub home">${logo("h", 38)}<span>Cyber<em>Net</em>Hub</span></a>
        <nav aria-label="Main">
          <ul class="nav-links" id="navLinks">
            ${NAV.map(([href, label]) => `<li><a href="${href}" class="${href === page ? "active" : ""}">${label}</a></li>`).join("")}
            <li><a href="contact.html" class="btn btn-sm">Get a Consultation</a></li>
          </ul>
        </nav>
        <div class="nav-actions">
          <button class="icon-btn" id="themeToggle" aria-label="Toggle light and dark theme" title="Toggle theme"></button>
          <button class="icon-btn menu-toggle" id="menuToggle" aria-label="Open menu" aria-expanded="false">☰</button>
        </div>
      </div>`;
  }

  // ----- Footer -----
  const footer = document.getElementById("siteFooter");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand" style="margin-bottom:.8rem">${logo("f", 34)}<span>Cyber<em>Net</em>Hub</span></a>
            <p>Independent cybersecurity consulting: testing, advisory, compliance and incident response.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              ${NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>contact@cybernethub.com</li>
              <li>+000 000 000 000</li>
              <li>Your city, Your country</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span id="year"></span> CyberNetHub. All rights reserved.</span>
          <span>Browser tools on this site run locally. Nothing you type is sent to a server.</span>
        </div>
      </div>
      <button class="icon-btn to-top" id="toTop" aria-label="Back to top">↑</button>`;
    document.getElementById("year").textContent = new Date().getFullYear();
  }

  // ----- Theme -----
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  function paintThemeBtn() {
    if (themeBtn) themeBtn.textContent = root.dataset.theme === "light" ? "🌙" : "☀️";
  }
  paintThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try { localStorage.setItem("cnh-theme", next); } catch (e) {}
      paintThemeBtn();
      document.dispatchEvent(new CustomEvent("themechange"));
    });
  }

  // ----- Mobile menu -----
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ----- Back to top -----
  const toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 600), { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // ----- Scroll reveal -----
  const targets = document.querySelectorAll(".card, .timeline li, .panel, .tool, details, .form, .section-head, .cta-band");
  targets.forEach((el) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add("show"));
  }
})();
