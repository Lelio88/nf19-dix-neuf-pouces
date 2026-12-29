/**
 * arene.js — Ce qui bouge et réagit pendant une épreuve : fond, adversaire en grand, coups, annonces.
 *
 *   fond(decor)               : le lieu de la mission, derrière toute la page
 *   geant(perso)              : l'adversaire ; { el, tete, humeur(nom, ms), base(nom), dire(texte) }
 *   coup(de, vers, svg, fin)  : un projectile part d'un élément et en touche un autre
 *   flotter(ancre, texte, c)  : un nombre s'envole au-dessus d'un élément
 *   secouer(el)               : tremblement bref
 *   confettis()               : pluie de fête, une fois
 *   compter(el, n, ecrire)    : un nombre qui défile jusqu'à n
 *
 * Choix : rien ici n'est nécessaire pour jouer. Avec « réduire les animations », ou si la cible est
 * hors de l'écran, chaque effet se réduit à son résultat, tout de suite.
 * Invariant : les éléments posés par-dessus la page ne reçoivent jamais le pointeur et se retirent seuls.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const { h } = X.util;
  const VOL = 380;
  const calme = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < root.innerHeight; };
  const milieu = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  const fond = (decor) => h('div', { class: 'fond', html: X.decor(decor), 'aria-hidden': 'true' });

  function geant(perso) {
    const tete = h('div', { class: 'gn-corps', 'aria-hidden': 'true', html: X.portrait(perso.portrait) });
    const bulle = h('p', { class: 'gn-bulle' });
    const el = h('aside', { class: 'geant', 'data-humeur': 'neutre' }, bulle, tete, h('p', { class: 'gn-nom', 'aria-hidden': 'true' }, perso.nom));
    let repos = 'neutre';
    let minuteur = null;
    return {
      el, tete,
      base(nom) { repos = nom; el.dataset.humeur = nom; },
      humeur(nom, ms) {
        clearTimeout(minuteur);
        el.dataset.humeur = repos;
        void el.offsetWidth;
        el.dataset.humeur = nom;
        if (ms) minuteur = setTimeout(() => { el.dataset.humeur = repos; }, ms);
      },
      /** « Nom : “…” » devient une bulle ; un message du jeu reste une note, sans guillemets. */
      dire(texte) {
        const cite = texte.startsWith(perso.nom + ' : ');
        bulle.classList.toggle('gn-note', !cite);
        bulle.textContent = (cite ? texte.slice(perso.nom.length + 3) : texte).replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
      },
    };
  }

  function coup(de, vers, dessin, fin) {
    if (calme() || !de || !de.animate || !visible(de) || !visible(vers)) { fin(); return; }
    const [x0, y0] = milieu(de);
    const [x1, y1] = milieu(vers);
    const el = h('div', { class: 'projectile', 'aria-hidden': 'true', html: dessin });
    document.body.append(el);
    const a = el.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(0.5)`, opacity: 0.4 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 70}px) scale(1.5) rotate(200deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x1}px, ${y1}px) scale(1) rotate(360deg)`, opacity: 1 },
    ], { duration: VOL, easing: 'cubic-bezier(0.3, 0, 0.8, 0.7)' });
    const poser = () => { el.remove(); fin(); };
    a.onfinish = poser;
    a.oncancel = poser;
  }

  function flotter(ancre, texte, classe) {
    if (!visible(ancre)) return;
    const [x, y] = milieu(ancre);
    const el = h('div', { class: 'flottant ' + (classe || ''), 'aria-hidden': 'true', style: { left: x + 'px', top: y + 'px' } }, texte);
    document.body.append(el);
    setTimeout(() => el.remove(), 1100);
  }

  function secouer(el) { el.classList.remove('secoue'); void el.offsetWidth; el.classList.add('secoue'); }

  function confettis() {
    if (calme()) return;
    const n = 46;
    const el = h('div', { class: 'confettis', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => h('i', { class: 'c' + (i % 4), style: { left: Math.random() * 100 + '%', '--d': Math.random() * 0.9 + 's', '--t': 2 + Math.random() * 1.6 + 's', '--r': Math.round(Math.random() * 900 - 450) + 'deg', '--x': Math.round(Math.random() * 160 - 80) + 'px' } })));
    document.body.append(el);
    setTimeout(() => el.remove(), 4600);
  }

  function compter(el, n, ecrire) {
    if (calme() || !n) { el.textContent = ecrire(n); return; }
    const t0 = Date.now();
    const pas = () => {
      const v = Math.min(1, (Date.now() - t0) / 900);
      el.textContent = ecrire(Math.round(n * (1 - (1 - v) ** 3)));
      if (v < 1 && el.isConnected) root.requestAnimationFrame(pas);
    };
    el.textContent = ecrire(0);
    root.requestAnimationFrame(pas);
    /* Un onglet en arrière-plan suspend les images : le vrai nombre finit toujours affiché. */
    setTimeout(() => { el.textContent = ecrire(n); }, 1300);
  }

  X.arene = { fond, geant, coup, flotter, secouer, confettis, compter, calme };
})(window);
