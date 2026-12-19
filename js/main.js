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

  /* Gallery filter. Shows the first 12 until "Show all" is pressed. */
  const FIRST = 12;
  const items = $$('#gallery-grid li'), filters = $$('.filters button');
  const more = $('#gallery-more'), status = $('#gallery-status');
  let filter = 'all', expanded = false;
  const matches = () => items.filter(li => filter === 'all' || li.dataset.cat.split(' ').includes(filter));
  const render = announce => {
    const found = matches();
    const shown = new Set(expanded ? found : found.slice(0, FIRST));
    items.forEach(li => { li.hidden = !shown.has(li); });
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

  /* Lightbox. Steps through every photo in the current filter. */
  const box = $('#lightbox'), img = $('#lb-img');
  let list = [], at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    const thumb = $('img', list[at]);
    const base = thumb.getAttribute('src').replace(/-800\.jpg$/, '');
    img.onerror = () => { img.onerror = null; img.src = `${base}-800.jpg`; };
    img.src = `${base}-1440.avif`;
    img.alt = thumb.alt;
    $('#lb-cap').textContent = thumb.alt;
    $('#lb-count').textContent = `${at + 1} of ${list.length}`;
  };
  $('#gallery-grid').addEventListener('click', e => {
    const li = e.target.closest('button')?.closest('li');
    if (!li) return;
    list = matches();
    show(list.indexOf(li));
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

  /* Quote form */
  const form = $('#quote-form'), note = $('#form-status'), send = $('[type=submit]', form);
  const say = (text, error = false) => { note.textContent = text; note.classList.toggle('error', error); };
  form.addEventListener('invalid', () => form.classList.add('tried'), true);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);

    // Until a Formspree ID is added, open the visitor's email app with the details filled in.
    if (form.action.includes('YOUR_FORM_ID')) {
      const body = ['name', 'phone', 'email', 'suburb', 'service', 'details']
        .map(k => `${k[0].toUpperCase() + k.slice(1)}: ${data.get(k)}`).join('\n');
      location.href = `mailto:moderntrendtiling@hotmail.com?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`;
      say('Your email app should open with these details. Press send there to finish, or call 0402 665 136.');
      return;
    }

    send.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      form.classList.remove('tried');
      say("Thanks, your request has been sent. We'll be in touch to arrange a measure and quote.");
    } catch {
      say("Your request didn't send. Check your connection and try again, or call 0402 665 136.", true);
    } finally {
      send.disabled = false;
    }
  });
})();
