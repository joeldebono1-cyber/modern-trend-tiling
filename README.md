# Modern Trend Tiling website

Plain HTML, CSS and JavaScript. There is nothing to install or build.

- `index.html`: all page content
- `css/styles.css`: styles (brand colours are at the top)
- `js/main.js`: menu, gallery, lightbox and quote form
- `images/`: web-sized photos and the logo

## Connect the quote form
1. Create a form at formspree.io and copy its ID.
2. In `index.html`, replace `YOUR_FORM_ID` with that ID.

Until then, the form opens the visitor's email app with the details filled in.

## Publish with GitHub Pages
Push this folder to a repository, then go to Settings > Pages and deploy from the `main` branch, root folder.

## Preview and going live
The site is in preview mode: a `noindex` line near the top of `index.html` asks Google not to list it.
Before going live, delete that line, then connect moderntrendtiling.com.au under Settings > Pages > Custom domain.
Connecting the domain replaces the current website.
