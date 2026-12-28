(() => {
  'use strict';
  const el = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const menu = el('.menu'), nav = el('#navigation'), language = el('#lang');
  const copy = all('[data-hi]').map(node => [node, node.textContent]);
  const labels = all('[data-hi-label]').map(node => [node, node.getAttribute('aria-label')]);
  const pictures = all('[data-hi-alt]').map(node => [node, node.alt]);
  const originalTitle = document.title;
  const linkedLanguage = () => ({'#hindi':'hi', '#english':'en'})[location.hash];
  const setLanguage = lang => {
    const hindi = lang === 'hi';
    document.documentElement.lang = lang;
    document.title = hindi ? 'रुक्मिणी पाठशाला, एक वैदिक समुदाय' : originalTitle;
    copy.forEach(([node, en]) => node.textContent = hindi ? node.dataset.hi : en);
    labels.forEach(([node, en]) => node.setAttribute('aria-label', hindi ? node.dataset.hiLabel : en));
    pictures.forEach(([node, en]) => node.alt = hindi ? node.dataset.hiAlt : en);
    const target = language.querySelector('span');
    target.textContent = hindi ? 'English' : 'हिन्दी';
    target.lang = hindi ? 'en' : 'hi';
  };
  let saved;
  try { saved = localStorage.getItem('site-lang'); } catch {}
  setLanguage(linkedLanguage() || (saved === 'en' ? 'en' : 'hi'));
  window.addEventListener('hashchange', () => {
    if (linkedLanguage()) { setLanguage(linkedLanguage()); window.scrollTo(0,0); }
  });
  language.addEventListener('click', () => {
    const lang = document.documentElement.lang === 'hi' ? 'en' : 'hi';
    const section = all('main > section, main > figure, .family section, #papers').reverse()
      .find(node => node.getBoundingClientRect().top < 140);
    const top = section?.getBoundingClientRect().top;
    setLanguage(lang);
    try { localStorage.setItem('site-lang', lang); } catch {}
    if (linkedLanguage()) history.replaceState(null, '', lang === 'en' ? '#english' : '#hindi');
    if (section) window.scrollBy({ top: section.getBoundingClientRect().top - top, behavior:'instant' });
  });
  function toggleMenu(on) {
    nav.classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
  }
  menu.addEventListener('click', () => {
    toggleMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (e.target.closest('a') || !e.target.closest('header')) toggleMenu(false);
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('header')) toggleMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
  });
  matchMedia('(min-width: 1021px)').addEventListener('change', () => toggleMenu(false));
  const dialog = el('dialog');
  el('.darshan button').addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  const links = all('#navigation a');
  const sections = links.map(link => el(link.hash));
  let pending = false;
  function markSection() {
    const index = sections.findIndex(s => {
      const r = s.getBoundingClientRect();
      return r.top <= 155 && r.bottom > 155;
    });
    links.forEach((a,i) => i === index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    pending = false;
  }
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(markSection); }
  }, {passive:true});
  markSection();
})();
