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

  /* Quote form */
  const form = $('#quote-form'), note = $('#form-status'), send = $('[type=submit]', form);
  const say = (text, error = false) => { note.textContent = text; note.classList.toggle('error', error); };
  const photos = $('#f-photos'), MAX_PHOTOS = 5, MAX_MB = 25;

  // Gentle checks: only a field that is wrong gets a red border and a short note under it.
  const messages = {
    name: 'Please add your name.',
    phone: 'Please add a phone number so we can call you back.',
    email: 'That email address doesn\'t look right.',
    service: 'Please choose the service you need.'
  };
  const check = el => {
    const field = el.closest('.field');
    let text = el.validity.valid ? '' : messages[el.name] || el.validationMessage;
    if (el === photos) {
      const files = [...photos.files];
      if (files.length > MAX_PHOTOS) text = `Please choose up to ${MAX_PHOTOS} photos.`;
      else if (files.some(f => f.size > MAX_MB * 1024 * 1024)) text = `Each photo needs to be under ${MAX_MB} MB.`;
    }
    let note = $('.field-error', field);
    field.classList.toggle('bad', !!text);
    if (!text) { note?.remove(); el.removeAttribute('aria-invalid'); return true; }
    if (!note) {
      note = document.createElement('p');
      note.className = 'field-error';
      note.id = `${el.id}-error`;
      field.append(note);
    }
    note.textContent = text;
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), note.id].filter((v, i, a) => v && a.indexOf(v) === i).join(' '));
    return false;
  };
  const inputs = $$('input:not([type=hidden]):not([name=_gotcha]), select, textarea', form);
  inputs.forEach(el => {
    // Clear a note as soon as it's fixed; never flag a field while someone is still typing in it.
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
    el.addEventListener('change', () => { if (el.type === 'file' || el.closest('.field').classList.contains('bad')) check(el); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = inputs.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    if (!photos.files.length) data.delete('photos');

    // Until a Formspree ID is added, open the visitor's email app with the details filled in.
    if (form.action.includes('YOUR_FORM_ID')) {
      const body = ['name', 'phone', 'email', 'suburb', 'service', 'details']
        .map(k => `${k[0].toUpperCase() + k.slice(1)}: ${data.get(k)}`).join('\n');
      location.href = `mailto:admin@moderntrendtiling.com.au?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`;
      say('Your email app should open with these details. Press send there to finish, or call 0402 665 136.');
      return;
    }

    send.disabled = true;
    say('Sending…');
    try {
      const post = body => fetch(form.action, { method: 'POST', body, headers: { Accept: 'application/json' } });
      let res = await post(data), photosDropped = false;
      // If the form service won't take the photos, still send the enquiry without them.
      if (!res.ok && data.has('photos')) {
        data.delete('photos');
        data.set('note', 'The customer tried to attach photos, but they could not be sent.');
        res = await post(data);
        photosDropped = res.ok;
      }
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say(photosDropped
        ? "Thanks, your request has been sent, but the photos didn't go through. Text them to 0402 665 136 if you'd like us to see them."
        : "Thanks, your request has been sent. We'll be in touch to arrange a measure and quote.");
    } catch {
      say("Your request didn't send. Check your connection and try again, or call 0402 665 136.", true);
    } finally {
      send.disabled = false;
    }
  });
})();
