# krautheim.me

Personal CV website of Matthias Krautheim: static HTML/CSS, bilingual (DE/EN), hosted on GitHub Pages.

- `index.html`: one-page CV in both languages; `?lang=de` / `?lang=en` links work.
- `cv/`: downloadable CV PDFs. Review both together when roles or dates change.
- `impressum.html`, `datenschutz.html`: bilingual legal pages (not indexed).
- `language.js`, `script.js`: language selection via URL, active language accessibility, and automatic copyright and experience counts (calendar year in Europe/Berlin; career start January 2008).
- No build step, no site cookies, no tracking, no persistent language storage. Inter is self-hosted (SIL OFL, see `assets/fonts/OFL.txt`).
- Canonical domain: `https://krautheim.me/`; do not change the CNAME to implement forwarding.

## Maintenance

Run `python3 scripts/check_site.py` and `node --check language.js && node --check script.js && node scripts/test_language.cjs` before committing. The GitHub Actions workflow checks internal links, resources and anchors on pushes, pull requests and weekly. External service availability should be reviewed separately, since those services may refuse bot traffic.

Review the published contact information, both CVs, provider arrangements and privacy notice whenever circumstances change; the privacy notice is dated by its actual review date, not the current year.
