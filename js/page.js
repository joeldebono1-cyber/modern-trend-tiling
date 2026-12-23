/* Menu and footer year for service pages. The home page uses main.js. */
(() => {
  'use strict';
  document.querySelector('#year').textContent = new Date().getFullYear();
  const nav = document.querySelector('#site-nav'), btn = document.querySelector('.menu-btn');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => { if (!e.target.closest('.site-header') || e.target.closest('#site-nav a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });
})();
