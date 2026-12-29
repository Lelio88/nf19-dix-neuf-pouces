/**
 * app.js — Démarrage : routeur, navigation, thème.
 *
 * Adresse : #module ou #module--parametre. Un module est une fonction
 * NF19.modes[nom](vue, parametre) qui remplit la vue vide qu'on lui donne.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append } = NF.util;

  function route() {
    const [name, ...rest] = (root.location.hash || '#accueil').slice(1).split('--');
    const mode = Object.prototype.hasOwnProperty.call(NF.modes, name) ? name : 'accueil';
    const view = document.getElementById('vue');
    view.replaceChildren();
    view.onkeydown = null;
    try {
      NF.modes[mode](view, rest.join('--') || null);
    } catch (e) {
      view.replaceChildren();
      append(view, [NF.ui.head('Cette page a rencontré une erreur', String((e && e.message) || e)), h('a', { class: 'btn', href: '#accueil' }, 'Revenir à l\'accueil')]);
    }
    const title = view.querySelector('h1');
    document.title = (title && mode !== 'accueil' ? title.textContent + ' · ' : '') + 'NF19, dix-neuf pouces';
    document.querySelectorAll('.nav a').forEach((a) => {
      if (a.getAttribute('href') === '#' + mode) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    root.scrollTo(0, 0);
  }

  function theme() {
    const button = document.getElementById('theme');
    const dark = () => (NF.store.state.theme ? NF.store.state.theme === 'nuit' : root.matchMedia('(prefers-color-scheme: dark)').matches);
    const paint = () => {
      document.documentElement.dataset.theme = dark() ? 'nuit' : 'jour';
      button.textContent = dark() ? 'Mode jour' : 'Mode nuit';
    };
    button.addEventListener('click', () => { const t = dark() ? 'jour' : 'nuit'; NF.store.update((s) => { s.theme = t; }); paint(); });
    paint();
  }

  NF.app = { route };
  theme();
  root.addEventListener('hashchange', () => { route(); document.getElementById('vue').focus({ preventScroll: true }); });
  route();
})(window);
