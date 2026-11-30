# DOPA — Ariel Ben Ami | Graphic Design & UX/UI

A static portfolio website (HTML / CSS / JS) for the graphic and UX/UI designer Ariel Ben Ami (DOPA), rebuilt from the old Adobe Portfolio site.

## Structure
- `index.html`: home page (hero, filterable work gallery, about, services).
- `project-*.html`: one page per project (19 projects).
- `about.html`, `contact.html`, `accessibility.html`, `privacy.html`.
- `css/`, `js/` (`main.js`, `accessibility.js`, `cookies.js`), `images/` (all WebP).

## Editing content
The pages are generated from `../_build/site.json` (texts, projects, image paths).
After editing, run from the `Dopa` folder:

    node _build/generate.js

## Running
No build step for the site itself: open `index.html` in a browser, or serve the folder from any static server.

## Credit
Design & development: [OMBee](https://ombee.co.il/)
