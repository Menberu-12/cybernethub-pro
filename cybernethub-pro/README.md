# CyberNetHub website

Static multi-page site (HTML, CSS, vanilla JavaScript). No build step, no dependencies.

## Run it
Open `index.html` in a browser. For the hash calculator to work in every browser, serve over `http://localhost` or HTTPS
(for example `python3 -m http.server` in this folder, then visit http://localhost:8000).

## Pages
- `index.html` Home: animated hero, services, threat explorer, process, FAQ
- `services.html` Detailed service descriptions and engagement models
- `assessment.html` 14-question security posture quiz with radar chart and recommendations
- `tools.html` Password analyzer, password generator, hash calculator, phishing link checker
- `insights.html` Searchable guides with an in-page reader
- `contact.html` Consultation request form

## Customise
- Contact details: search for `contact@cybernethub.com`, `+000 000 000 000` and `Your city, Your country`
  in `common.js`, `contact.html` and `contact.js`.
- Colours: edit the CSS variables at the top of `style.css`.
- Guides: edit the `ARTICLES` array in `insights.js`.
- Quiz questions and advice: edit `QUESTIONS` and `DOMAINS` in `assessment.js`.
- Contact form: it currently opens the visitor's email app. Replace the `mailto:` code in `contact.js` with a
  call to Formspree, Netlify Forms or your own API to receive requests directly.

## Before going live
- Add real client logos, certifications and testimonials only once you have them.
- Add a privacy policy page and, if you add analytics or cookies, a consent banner.
- Serve over HTTPS and add standard security headers (CSP, HSTS, X-Content-Type-Options).
