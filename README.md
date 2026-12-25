# CyberKatha website

The public website of CyberKatha, a cyber safety awareness initiative of Team Hash Foundation.

Live preview: https://mrrajputhacker-bot.github.io/cyberkatha-website/

This repository holds the finished pages. GitHub Pages publishes the `main` branch from the root folder.

- `*.html`: the pages. Each holds English and Hindi text, and the switch at the top shows one of them.
- `assets/site.css` and `assets/site.js`: the design and the behaviour.
- `assets/fonts`: Anek Latin and Anek Devanagari, under the SIL Open Font License.
- `assets/img`: photographs from real sessions, partner logos and the India map outline (svg-maps, CC BY 4.0, simplified).
- `.github/workflows/unpack.yml`: if a website `.zip` is uploaded to the root folder, this puts its files in place.

## Before moving to cyberkatha.com

- Use the full website package. Five photographs on this preview load from cyberkatha.com and teamhashfoundation.org; the package holds its own copies.
- This preview asks search engines not to list it, so that it does not compete with the official website. The build for cyberkatha.com does not.
- Connect a form service. Until then, the forms prepare an email and say clearly that nothing has been sent.
