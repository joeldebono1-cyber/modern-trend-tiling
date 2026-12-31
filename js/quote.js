/* Quote form and lead tracking. Used on the home page and every service page. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Google Analytics: paste the Measurement ID (it starts with G-) between the quotes to turn it on.
     While this is empty nothing loads. Update the cookies section of the privacy policy when you turn it on. */
  const GA_ID = '';
  if (GA_ID && location.hostname.endsWith('moderntrendtiling.com.au')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
  }
  const track = (name, details) => { if (window.gtag) window.gtag('event', name, { page_path: location.pathname, ...details }); };

  /* How this visitor found the site. Kept for this visit only (no cookies) and sent only with a quote request. */
  const findSource = () => {
    const q = new URLSearchParams(location.search);
    let ref = document.referrer;
    try { ref = sessionStorage.getItem('mtt_ref') || ref; } catch { /* storage is off */ }
    let host = '';
    try { host = new URL(ref).hostname; } catch { /* no referrer */ }
    if (['gclid', 'gbraid', 'wbraid'].some(k => q.has(k))) return 'Google ad';
    if (q.get('utm_campaign') === 'gbp') return 'Google Business Profile';
    if (q.get('utm_source')) return [q.get('utm_source'), q.get('utm_medium')].filter(Boolean).join(' / ').slice(0, 80);
    if (/(^|\.)google\./.test(host) || host.includes('googlequicksearchbox')) return 'Google search';
    if (/(^|\.)youtube\.com$/.test(host)) return 'YouTube';
    if (/(^|\.)facebook\.com$/.test(host)) return 'Facebook';
    if (/(^|\.)instagram\.com$/.test(host)) return 'Instagram';
    if (host && host !== location.hostname) return host;
    return 'Not known (typed the address, or came from an app or text)';
  };
  let visit;
  try { visit = JSON.parse(sessionStorage.getItem('mtt_visit')); } catch { /* storage is off */ }
  if (!visit) {
    visit = { source: findSource(), landing: location.pathname };
    try { sessionStorage.setItem('mtt_visit', JSON.stringify(visit)); } catch { /* storage is off */ }
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (a) track(a.href.startsWith('tel:') ? 'phone_click' : 'email_click', { lead_source: visit.source });
  });

  /* Quote form */
  const form = $('#quote-form'), note = $('#form-status'), send = $('[type=submit]', form);
  const say = (text, error = false) => { note.textContent = text; note.classList.toggle('error', error); };

  // Gentle checks: only a field that is wrong gets a red border and a short note under it.
  const messages = {
    name: 'Please add your name.',
    phone: 'Please add a phone number so we can call you back.',
    email: 'That email address doesn\'t look right.',
    service: 'Please choose the service you need.'
  };
  const check = el => {
    const field = el.closest('.field');
    const text = el.validity.valid ? '' : messages[el.name] || el.validationMessage;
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
    el.addEventListener('change', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = inputs.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    // Goes in the enquiry email, so you can see what is bringing in work.
    data.set('came_from', visit.source);
    data.set('first_page', visit.landing);
    data.set('sent_from', location.pathname);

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
      const res = await post(data);
      if (!res.ok) throw new Error(res.status);
      const service = data.get('service');
      form.reset();
      track('generate_lead', { service, lead_source: visit.source });
      say("Thanks, your request has been sent. We'll be in touch to arrange a measure and quote.");
    } catch {
      say("Your request didn't send. Check your connection and try again, or call 0402 665 136.", true);
    } finally {
      send.disabled = false;
    }
  });
})();
