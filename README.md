# Kwanele Hadebe, portfolio

Static site: HTML, CSS and JavaScript. No build step, no WebGL, no external requests.

## Run locally
    python3 -m http.server 8000      # then open http://localhost:8000

## Deploy
Replace the contents of the `kwanele-portfolio` repository with these files and push.
Delete the old `assets/` folder first: it holds an unused earlier build.
Vercel serves the folder as it is.

## Files
- `index.html`: all content
- `assets/css/style.css`: colours (top of file), type, layout
- `assets/js/stage.js`: the 22 blocks and the shape for each chapter
- `assets/js/main.js`: navigation, scroll sequence, interactions
- `assets/vendor/`: GSAP 3.15.1 and ScrollTrigger

## Behaviour
- Screens at least 1000 x 560: one 3D scene follows the scroll.
- Smaller screens: each chapter has its own scene that rebuilds as it enters.
- Reduced motion, or GSAP fails to load: the scenes are still, content is unchanged.
- No JavaScript: content only, with no empty space.

## Editing
- API routes shown on the page: `API` in `main.js` (and the initial list in `index.html`).
- A second project: add another block inside `#work` in `index.html`.
- New résumé: replace `resume.pdf`.
