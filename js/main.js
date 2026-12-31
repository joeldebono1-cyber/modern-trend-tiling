(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  /* Mobile menu */
  const nav = $('#site-nav'), menuBtn = $('.menu-btn');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* Gallery: one card per job. A filter shows the jobs that have a matching photo,
     with the first matching photo as the card's cover. Shows the first 12 until "Show all" is pressed. */
  const FIRST = 12;
  const items = $$('#gallery-grid li'), filters = $$('.filters button');
  const more = $('#gallery-more'), status = $('#gallery-status');
  items.forEach(li => { li.photos = JSON.parse(li.dataset.photos); });
  let filter = 'all', expanded = false;
  const fits = p => filter === 'all' || p.cat.split(' ').includes(filter);
  const matches = () => items.filter(li => li.photos.some(fits));
  const setCover = li => {
    const p = li.photos.find(fits) || li.photos[0];
    const img = $('img', li), base = `images/gallery/${p.src}`;
    if (img.getAttribute('src') === `${base}-800.jpg`) return;
    $('source', li).srcset = `${base}-480.avif 480w, ${base}-800.avif 800w`;
    img.src = `${base}-800.jpg`;
    img.alt = p.alt;
  };
  const render = announce => {
    const found = matches();
    const shown = new Set(expanded ? found : found.slice(0, FIRST));
    items.forEach(li => { li.hidden = !shown.has(li); if (!li.hidden) setCover(li); });
    more.hidden = shown.size === found.length;
    more.textContent = `Show all ${found.length} projects`;
    if (announce) status.textContent = `Showing ${shown.size} of ${found.length} projects`;
  };
  const setFilter = name => {
    filter = name;
    expanded = false;
    filters.forEach(x => x.setAttribute('aria-pressed', x.dataset.filter === name));
    render(true);
  };
  filters.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));

  /* Service cards: show matching photos, or pre-select the service on the quote form */
  $$('[data-show]').forEach(a => a.addEventListener('click', () => {
    setFilter(a.dataset.show);
    const row = $('.filters'), on = $('[aria-pressed="true"]', row);
    row.scrollLeft = on.offsetLeft - row.offsetLeft - 20;
  }));
  $$('[data-service]').forEach(a => a.addEventListener('click', () => { $('#f-service').value = a.dataset.service; }));
  more.addEventListener('click', () => {
    const next = matches()[FIRST];
    expanded = true;
    render(true);
    if (next) $('button', next).focus({ preventScroll: true });
  });
  render();

  /* Reviews: the first few show, the rest open with "Show all". */
  const revMore = $('#reviews-more');
  if (revMore) revMore.addEventListener('click', () => {
    const hidden = $$('#review-list .review[hidden]');
    hidden.forEach(r => { r.hidden = false; });
    revMore.setAttribute('aria-expanded', 'true');
    revMore.hidden = true;
    if (hidden[0]) { hidden[0].tabIndex = -1; hidden[0].focus({ preventScroll: true }); }
  });

  /* Lightbox. Steps through every photo of the job that was tapped, starting at its cover. */
  const box = $('#lightbox'), img = $('#lb-img');
  let list = [], at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    const p = list[at], base = `images/gallery/${p.src}`;
    img.onerror = () => { img.onerror = null; img.src = `${base}-800.jpg`; };
    img.src = `${base}-1440.avif`;
    img.alt = p.alt;
    $('#lb-cap').textContent = p.alt;
    $('#lb-count').textContent = `${at + 1} of ${list.length}`;
    const single = list.length < 2;
    $('.lb-prev').hidden = single;
    $('.lb-next').hidden = single;
  };
  $('#gallery-grid').addEventListener('click', e => {
    const li = e.target.closest('button')?.closest('li');
    if (!li) return;
    list = li.photos;
    show(Math.max(0, list.findIndex(fits)));
    box.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  $('.lb-close').addEventListener('click', () => box.close());
  $('.lb-prev').addEventListener('click', () => show(at - 1));
  $('.lb-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    img.removeAttribute('src');
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let startX = null;
  box.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
