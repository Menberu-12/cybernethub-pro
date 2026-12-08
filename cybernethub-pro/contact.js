(function () {
  const TO = "contact@cybernethub.com"; // change to your real address
  const form = document.getElementById("contactForm");
  const msg = document.getElementById("formMsg");

  // Prefill from the assessment results page
  const p = new URLSearchParams(location.search);
  if (p.get("topic") === "assessment") {
    form.service.value = "Security assessment follow-up";
    const score = p.get("score"), weak = p.get("weak");
    if (score) {
      form.message.value = `I completed the online security posture assessment and scored ${score}/100. My weakest area was "${weak || "n/a"}". I would like an expert review and recommendations.`;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    ["name", "email", "message"].forEach((k) => f[k].classList.remove("invalid"));
    let ok = true;
    if (!f.name.value.trim()) { f.name.classList.add("invalid"); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) { f.email.classList.add("invalid"); ok = false; }
    if (f.message.value.trim().length < 10) { f.message.classList.add("invalid"); ok = false; }
    if (!f.consent.checked) ok = false;

    if (!ok) {
      msg.style.color = "var(--bad)";
      msg.textContent = "Please complete the highlighted fields and tick the consent box.";
      return;
    }

    const body = [
      `Name: ${f.name.value.trim()}`,
      `Email: ${f.email.value.trim()}`,
      `Company: ${f.company.value.trim() || "-"}`,
      `Size: ${f.size.value}`,
      `Service: ${f.service.value}`,
      `Urgency: ${f.urgency.value}`,
      "",
      f.message.value.trim()
    ].join("\n");

    // No backend yet: this opens the visitor's email app with the request prefilled.
    // To collect requests directly, replace this with a fetch() to your form service
    // (e.g. Formspree, Netlify Forms) or your own API.
    const href = `mailto:${TO}?subject=${encodeURIComponent("Consultation request: " + f.service.value)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;

    msg.style.color = "var(--good)";
    msg.textContent = "Your email app should open with the request ready to send. If it does not, email us directly at " + TO + ".";
  });
})();
