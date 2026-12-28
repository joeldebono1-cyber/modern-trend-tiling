# Modern Trend Tiling website

Plain HTML, CSS and JavaScript. There is nothing to install or build.

- `index.html`: all page content
- `bathroom-renovations/index.html`: bathroom renovations service page
- `tiling/`: floor, waterproofing, kitchen, pool and commercial pages (service pages use `css/service-page.css` and `js/page.js`)
- `css/styles.css`: styles (brand colours are at the top)
- `js/main.js`: menu, gallery, lightbox and quote form
- `images/`: web-sized photos and the logo

## Quote form
Requests go to the "Website quote requests" form at formspree.io (ID `mvkrbjva`), which emails them to the business.
To use a different form, change the ID in the `<form>` tag in `index.html`.

## Publish with GitHub Pages
Push this folder to a repository, then go to Settings > Pages and deploy from the `main` branch, root folder.

## Live site
The site is live at moderntrendtiling.com.au. Anything pushed to `main` goes live.
When you add a page, add its address to `sitemap.xml`.
