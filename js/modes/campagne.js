/**
 * modes/campagne.js — Le jeu : carte des missions, dossier à lire, épreuve, récompense.
 *
 * Une mission passe par : scène, dossier (le cours), épreuve, scène, récompense. L'épreuve est
 *   - 'duel'    : questions et défis des chapitres `ch`, contre un adversaire (chronométrée si `chrono`) ;
 *   - 'atelier' : un exercice existant, joué dans la mission, validé dès que score() >= besoin ;
 *   - 'lien'    : une page à part (sujet blanc), validée au retour de la même façon.
 *
 * Choix : les réponses alimentent aussi la révision espacée du site (monde.apprendre), à leur
 * premier passage seulement. Le jeu et l'entraînement partagent la même mémoire.
 * Tout ce qui bouge (adversaire en grand, coups, confettis) vient de js/core/arene.js ; les règles
 * n'en dépendent jamais.
 * Une épreuve quittée se reprend où elle en était : son état est gardé pour la durée de l'onglet.
 * Invariant : une mission s'ouvre quand la précédente est réussie ; rejouer garde le meilleur score.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const { h, append, p, rich } = X.util;
  const P = X.partie;
  const C = X.campagne;
  const W = X.monde;
  const S = X.store;
  const A = X.arene;
  const CHRONO = 45;
  const CHRONO_LONG = 70;
  const CHRONO_DEFI = 100;
  /** Défis par épreuve : les autres places reviennent aux questions. */
  const DEFIS = { duel: 2, boss: 4 };
  const PAUSE = 'duel-' + C.titre;
  const camp = () => S.state.camp;
  const faites = () => camp().faites || {};
  const maj = (fn) => S.update((s) => { s.camp = { ...s.camp, ...fn(s.camp) }; });
  const pluriel = (n, un, des) => n + '\u00a0' + (n > 1 ? des || un + 's' : un);
  const melange = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const btn = (texte, onclick, fort) => h('button', { type: 'button', class: 'j-btn' + (fort ? ' j-fort' : ''), onclick }, texte);
  const actes = (m) => C.actes.find((a) => a.id === m.acte);
  const courante = () => C.missions[P.etat(C.missions, faites()).indexOf('ouverte')] || null;
  const stars = (n) => h('span', { class: 'etoiles', role: 'img', 'aria-label': pluriel(n, 'étoile') + ' sur 3' }, [1, 2, 3].map((k) => h('i', { class: k <= n ? 'on' : '' }, '★')));

  /** Tout ce qu'une épreuve peut demander : les questions du cours, puis les défis. */
  const vivier = (m) => [...m.ch.flatMap((ch) => W.questions(ch)), ...m.ch.flatMap(X.defis.liste)];

  /** Où en est-on dans la mission ouverte : gardé en mémoire, pour survivre aux pages qui se rechargent. */
  let cours = { id: null, phase: 'i' };

  /* --- Épreuve en pause --- */
  const pause = {
    lire: () => { try { return JSON.parse(root.sessionStorage.getItem(PAUSE)); } catch (e) { return null; } },
    garder: (d) => { try { root.sessionStorage.setItem(PAUSE, JSON.stringify(d)); } catch (e) { /* sans stockage, l'épreuve recommence */ } },
    oter: () => { try { root.sessionStorage.removeItem(PAUSE); } catch (e) { /* rien à oter */ } },
  };
  /** Rend l'épreuve laissée en plan pour cette mission, si ses questions existent toujours. */
  function reprise(m) {
    const d = pause.lire();
    if (!d || d.id !== m.id || !d.etat || d.etat.fini) return null;
    const par = Object.fromEntries(vivier(m).map((q) => [q.id, q]));
    return d.etat.ids.every((id) => par[id]) ? { ...d, qs: d.etat.ids.map((id) => par[id]), ratees: d.ratees.map((id) => par[id]).filter(Boolean) } : null;
  }

  /* --- Carte --- */
  function reglages() {
    const temps = btn('', () => { maj((c) => ({ libre: !c.libre })); peindre(); });
    const peindre = () => { temps.textContent = camp().libre ? 'Remettre le chrono' : 'Jouer sans chrono'; };
    peindre();
    return h('section', { class: 'reglages' }, h('h2', null, 'Réglages'), X.sons.volumes(), h('div', { class: 'j-actions' }, X.sons.bouton(), temps));
  }

  function affiche() {
    const m = courante();
    const total = P.xp(faites());
    const g = P.grade(total, C.grades);
    const n = Object.keys(faites()).length;
    return h('section', { class: 'affiche' }, h('div', { class: 'aff-decor', html: X.decor((m || C.missions[C.missions.length - 1]).decor), 'aria-hidden': 'true' }),
      h('div', { class: 'aff-texte' }, h('h1', null, C.titre), h('p', null, n ? (m ? C.reprise : C.termine) : C.pitch),
        h('p', { class: 'aff-grade' }, h('strong', null, g.nom), g.suivant ? ' ' + total + ' points, ' + (g.seuil - total) + ' avant « ' + g.suivant + ' »' : ' ' + total + ' points'),
        m ? h('p', null, h('a', { class: 'j-btn j-fort', href: '#campagne--' + m.id }, (n ? 'Mission ' + (C.missions.indexOf(m) + 1) : 'Commencer') + ' : ' + m.titre)) : null,
        W.enseigne ? W.enseigne() : null));
  }

  function trace(liste) {
    const n = liste.length;
    const y = (k) => ((k + 0.5) / n) * 100;
    const pts = liste.map((_, k) => [W.x(k, n), y(k)]);
    let d = 'M' + pts[0].join(' ');
    pts.slice(1).forEach(([px, py], k) => { const [ax, ay] = pts[k]; d += W.courbe ? ` C${ax} ${(ay + py) / 2} ${px} ${(ay + py) / 2} ${px} ${py}` : ` L${px} ${py}`; });
    return h('div', { class: 'sentier', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="t1" d="${d}"/><path class="t2" d="${d}"/></svg>` });
  }

  function etape(m, e, x) {
    const i = C.missions.indexOf(m) + 1;
    const f = faites()[m.id];
    const contenu = [h('span', { class: 'et-point' }, e === 'faite' ? '✓' : String(i)), h('span', { class: 'et-nom' }, h('strong', null, m.titre), h('small', null, e === 'close' ? 'Fermée' : m.but))];
    return h('li', { class: 'etape e-' + e + ' t-' + m.type + (m.chrono ? ' t-boss' : ''), style: { '--x': String(x) } },
      e === 'close' ? h('div', { class: 'et-lien' }, contenu) : h('a', { class: 'et-lien', href: '#campagne--' + m.id }, contenu, f ? stars(f.etoiles) : null),
      e === 'ouverte' ? h('span', { class: 'pion', 'aria-hidden': 'true', html: W.pion || '' }) : null);
  }

  function carte(vue) {
    cours = { id: null, phase: 'i' };
    const etats = P.etat(C.missions, faites());
    append(vue, [affiche(), courante() ? null : fin(), C.actes.map((a) => {
      const liste = C.missions.filter((m) => m.acte === a.id);
      const fait = liste.filter((m) => faites()[m.id]).length;
      return h('section', { class: 'acte a-' + a.id }, h('header', null, h('h2', null, a.titre), p(a.lieu), h('span', { class: 'acte-n' }, fait + '/' + liste.length)),
        h('div', { class: 'chemin' }, trace(liste), h('ol', { class: 'etapes' }, liste.map((m, k) => etape(m, etats[C.missions.indexOf(m)], W.x(k, liste.length))))));
    }), tresor(), reglages()]);
  }

  /** L'histoire finie, son dernier mot reste sur la carte. */
  const fin = () => (W.epilogue ? h('section', { class: 'fin-histoire' }, W.epilogue()) : null);

  function tresor() {
    const objets = C.missions.filter((m) => m.prix && faites()[m.id]);
    return objets.length ? h('section', { class: 'tresor' }, h('h2', null, C.tresor), h('ul', null, objets.map((m) => h('li', null, h('strong', null, m.prix[0]), h('span', { html: rich(m.prix[1]) }))))) : null;
  }

  /* --- Dossier --- */
  /** Ce que les décisions déjà prises changent à cette épreuve, si le site en tient compte. */
  const prepa = (m) => { const mot = W.prepa && W.prepa(m); return mot ? h('p', { class: 'prepa' }, mot) : null; };
  function dossier(vue, m) {
    const pret = () => btn("C'est parti", () => aller(m, 'e'), true);
    append(vue, [h('div', { class: 'j-page' }, bandeau(m, 'Dossier à lire'), h('div', { class: 'j-actions' }, pret(), h('span', { class: 'j-petit' }, "Lis d'abord : tu n'y auras plus accès pendant l'épreuve.")), prepa(m),
      m.ch.map((ch) => W.fiche(ch)), h('div', { class: 'j-actions j-bas' }, pret()))]);
  }

  const bandeau = (m, quoi) => h('header', { class: 'bandeau' }, h('span', { class: 'bandeau-outils' }, X.sons.bouton(), h('a', { class: 'j-lien', href: '#campagne' }, 'Quitter')), h('p', null, actes(m).titre + ', ' + quoi.toLowerCase()), h('h1', null, m.titre));

  /* --- Duel --- */
  function tirer(m) {
    const tous = m.ch.flatMap((ch) => W.questions(ch));
    const neufs = melange(tous).sort((a, b) => W.connue(a) - W.connue(b));
    const defis = X.defis.piocher(m.ch, m.chrono ? DEFIS.boss : DEFIS.duel, melange);
    return X.defis.glisser(melange(neufs.slice(0, Math.min((m.n || 8) - defis.length, tous.length))), defis);
  }

  /** Bandeau de l'épreuve : posé une fois, puis mis à jour, pour que les barres glissent. */
  function hud(m, depart) {
    const adv = C.persos[m.contre || C.adversaire];
    const vie = h('i');
    const lui = h('div', { class: 'hud-adv', role: 'img' }, h('span', { class: 'hud-tete', html: X.portrait(adv.portrait) }), h('div', null, h('span', null, adv.nom), h('b', { class: 'pv' }, vie)));
    const miennes = Object.keys(depart.jauges).map((k) => {
      const cases = Array.from({ length: depart.max[k] }, () => h('i'));
      return { k, cases, el: h('div', { class: 'jauge j-' + k, role: 'img' }, h('span', null, W.jauges[k][0]), h('b', null, cases)) };
    });
    const secouer = (el, classe) => { el.classList.remove('choc', 'gain'); void el.offsetWidth; if (classe) el.classList.add(classe); };
    function poser(etat) {
      miennes.forEach(({ k, cases, el }) => {
        cases.forEach((c, i) => c.classList.toggle('on', i < etat.jauges[k]));
        el.setAttribute('aria-label', W.jauges[k][0] + ' : ' + etat.jauges[k] + ' sur ' + etat.max[k]);
        secouer(el, etat.perdue === k ? 'choc' : etat.bonus === k ? 'gain' : null);
      });
      if (vie.dataset.pv && Number(vie.dataset.pv) > etat.pv) secouer(lui, 'choc');
      vie.dataset.pv = String(etat.pv);
      vie.style.setProperty('--v', String(etat.pv / etat.pvMax));
      lui.setAttribute('aria-label', adv.nom + ' : ' + etat.pv + ' sur ' + etat.pvMax);
    }
    poser(depart);
    return { el: h('div', { class: 'hud' }, h('div', { class: 'hud-moi' }, miennes.map((x) => x.el)), lui), poser, lui, jauge: (k) => (miennes.find((x) => x.k === k) || miennes[0]).el };
  }

  /** Rend de quoi répondre : { el, aide, montrer }. `regler` reçoit la réponse au fil des gestes. */
  const proposer = (q, regler) => (q.f ? X.defi.proposer(q, regler) : choix(q, regler));

  function choix(q, regler) {
    const ordre = melange(q.c.map((_, i) => i));
    let pris = [];
    const bs = ordre.map((i, k) => h('button', { type: 'button', class: 'rep', 'aria-pressed': 'false', onclick: () => {
      if (q.multi) pris = pris.includes(i) ? pris.filter((x) => x !== i) : [...pris, i]; else pris = [i];
      bs.forEach((b, j) => b.setAttribute('aria-pressed', String(pris.includes(ordre[j]))));
      regler(pris);
    } }, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', { html: rich(q.mono ? '`' + q.c[i] + '`' : q.c[i]) })));
    return {
      el: h('div', { class: 'reps' }, bs),
      /** Joker : retire deux mauvaises réponses. */
      aide: q.c.length < 3 ? null : () => { melange(ordre.map((i, k) => k).filter((k) => !q.right.includes(ordre[k]))).slice(0, Math.max(1, q.c.length - 2 - (q.multi ? 1 : 0))).forEach((k) => { bs[k].disabled = true; bs[k].classList.add('barre'); pris = pris.filter((x) => x !== ordre[k]); bs[k].setAttribute('aria-pressed', 'false'); }); regler(pris); },
      montrer: () => bs.forEach((b, k) => { const bon = q.right.includes(ordre[k]); b.disabled = true; if (bon) b.classList.add('bonne'); else if (pris.includes(ordre[k])) b.classList.add('mauvaise'); }),
    };
  }
  const juste = (q, pris) => (q.f ? X.defis.juste(q, pris) : pris.length === q.right.length && q.right.every((i) => pris.includes(i)));
  const solution = (q) => (q.f ? X.defis.solution(q) : q.right.map((i) => (q.mono ? '`' + q.c[i] + '`' : q.c[i])).join(' ; ') + '.');

  function duel(vue, m) {
    const suivi = reprise(m);
    const qs = suivi ? suivi.qs : tirer(m);
    const par = Object.fromEntries(qs.map((q) => [q.id, q]));
    let etat = suivi ? suivi.etat : P.creer({ ids: qs.map((q) => q.id), jauges: W.depart(m), pv: Math.max(1, Math.round(qs.length * (W.mise ? 1.4 : 1))) });
    let joker = suivi ? suivi.joker : true;
    let horloge = null;
    let mot = suivi ? 'On reprend où tu en étais.' : null;
    const ratees = suivi ? suivi.ratees : [];
    const garder = () => pause.garder({ id: m.id, etat, joker, ratees: ratees.map((q) => q.id) });
    const bord = hud(m, etat);
    const haut = h('div', { class: 'hud-place' }, bord.el);
    const scene = h('div', { class: 'arene' });
    const geant = A.geant(C.persos[m.contre || C.adversaire]);
    const enRage = () => !!m.chrono && etat.pv <= etat.pvMax / 2;
    if (enRage()) geant.base('rage');
    append(vue, [h('div', { class: 'j-page sur-fond' + (m.chrono ? ' boss' : '') }, A.fond(m.decor), bandeau(m, m.chrono ? 'Face-à-face' : 'Épreuve'), haut, h('div', { class: 'ring' }, scene, geant.el))]);
    X.ambiance.jouer(m.chrono ? 'tension' : (W.ambiances || {})[m.decor] || null);

    function tour() {
      garder();
      const q = par[etat.file[0]];
      const premier = !etat.vus.includes(q.id);
      const zone = h('div', { class: 'j-actions' });
      let pris = [];
      const go = (verdict, mise, conf) => { clearInterval(horloge); juger(q, verdict, mise, conf, premier, prop, zone); };
      const valider = W.mise
        ? [btn('Certain : je mise 2', () => go(juste(q, pris) ? 'juste' : 'faux', 2, 'sur'), true), btn("J'hésite : je mise 1", () => go(juste(q, pris) ? 'juste' : 'faux', 1, 'doute'))]
        : [btn(W.valider || 'Répondre', () => go(juste(q, pris) ? 'juste' : 'faux', 1, 'sur'), true)];
      const prop = proposer(q, (x) => { pris = x; valider.forEach((b) => { b.disabled = !x.length; }); });
      valider.forEach((b) => { b.disabled = true; });
      const jk = joker && prop.aide ? btn(W.joker, () => { joker = false; jk.remove(); prop.aide(); }) : null;
      append(zone, [valider, etat.file.length > 1 ? btn('Passer', passer) : null, jk]);
      const temps = m.chrono && !camp().libre ? h('div', { class: 'chrono', role: 'timer', 'aria-label': 'Temps pour répondre' }, h('i')) : null;
      geant.dire(mot || (premier ? (enRage() && W.rage) || W.pique() : W.retour));
      scene.replaceChildren(temps || '', h('section', { class: 'carte-q', 'aria-label': q.f ? 'Défi' : 'Question' }, q.f ? h('p', { class: 'defi-nom' }, X.defis.FORMES[q.f].nom) : null, h('p', { class: 'enonce', tabindex: '-1', html: rich(q.q) }), q.code ? X.util.code(q.code, 'js') : null, q.multi ? h('p', { class: 'j-petit' }, 'Plusieurs bonnes réponses : il les faut toutes.') : null, q.f ? h('p', { class: 'j-petit' }, X.defis.FORMES[q.f].aide) : null, prop.el, zone));
      mot = null;
      if (temps) compter(temps, q.f ? CHRONO_DEFI : q.code || q.multi ? CHRONO_LONG : CHRONO, () => go('faux', 1, null));
      scene.querySelector('.enonce').focus({ preventScroll: true });
      cadrer();
    }

    /** Une question commence toujours sous le bandeau collant, jamais derrière. */
    function cadrer() {
      const y = scene.getBoundingClientRect().top + root.scrollY - haut.offsetHeight - parseFloat(getComputedStyle(haut).top || 0) - 8;
      if (root.scrollY > y) root.scrollTo(0, Math.max(0, y));
    }

    /** Mettre de côté ne montre pas la réponse : la question revient à la fin. */
    function passer() {
      clearInterval(horloge);
      etat = P.jouer(etat, 'vide');
      bord.poser(etat);
      mot = 'Question mise de côté : elle reviendra. La troisième étoile, elle, est partie.';
      tour();
    }

    function compter(el, duree, fin) {
      const t0 = Date.now();
      clearInterval(horloge);
      let dernier = null;
      horloge = setInterval(() => {
        if (!el.isConnected) { clearInterval(horloge); return; }
        const reste = 1 - (Date.now() - t0) / (duree * 1000);
        const s = Math.ceil(reste * duree);
        el.style.setProperty('--v', String(Math.max(0, reste)));
        el.classList.toggle('urgent', reste < 0.25);
        if (reste < 0.25 && reste > 0 && s !== dernier) { dernier = s; X.sons.jouer('tic'); }
        if (reste <= 0) { clearInterval(horloge); fin(); }
      }, 200);
    }

    function juger(q, verdict, mise, conf, premier, prop, zone) {
      if (premier && !q.f) W.apprendre(q, verdict, conf);
      if (verdict !== 'juste' && !ratees.includes(q)) ratees.push(q);
      const avant = etat;
      const calmeAvant = !enRage();
      etat = P.jouer(etat, verdict, mise);
      garder();
      prop.montrer();
      frapper(verdict, avant, calmeAvant);
      const titre = verdict === 'juste' ? (etat.serie >= 3 ? W.serie(etat.serie) : 'Juste') : 'Faux';
      const suite = btn(etat.fini ? 'Voir le résultat' : 'Continuer', () => (etat.fini ? fin() : tour()), true);
      const bilan = verdict === 'faux' ? W.jauges[etat.perdue][1].replace('N', String(mise)) : etat.bonus ? W.jauges[etat.bonus][2] : '';
      zone.replaceWith(h('div', { class: 'arret v-' + verdict, role: 'status' }, h('strong', null, titre), q.f ? (q.f === 'ligne' ? p(solution(q)) : null) : verdict === 'juste' ? null : p('Réponse : ' + solution(q)), p(q.why), bilan ? h('p', { class: 'j-petit' }, bilan) : null, h('div', { class: 'j-actions' }, suite)));
      suite.focus({ preventScroll: true });
      suite.scrollIntoView({ block: 'nearest' });
    }

    /** Montre le coup : le mien part de la réponse vers l'adversaire, le sien fait trembler la carte. */
    function frapper(verdict, avant, calmeAvant) {
      const carteQ = scene.querySelector('.carte-q');
      const cible = root.matchMedia('(min-width: 62rem)').matches ? geant.tete : bord.lui;
      if (verdict !== 'juste') {
        X.sons.jouer('faux');
        geant.humeur('moque', 1800);
        bord.poser(etat);
        A.secouer(carteQ);
        A.flotter(bord.jauge(etat.perdue), '−' + (avant.jauges[etat.perdue] - etat.jauges[etat.perdue]), 'f-mal');
        return;
      }
      X.sons.jouer(etat.serie >= 3 ? 'serie' : 'juste', etat.serie);
      if (etat.xp > avant.xp) A.flotter(carteQ.querySelector('.bonne') || carteQ, '+' + (etat.xp - avant.xp), 'f-bien');
      A.coup(carteQ.querySelector('.bonne'), cible, W.projectile || W.pion, () => {
        X.sons.jouer('coup');
        bord.poser(etat);
        A.flotter(cible, '−' + (avant.pv - etat.pv), 'f-coup');
        if (etat.fini) { geant.base('ko'); geant.humeur('ko'); return; }
        if (calmeAvant && enRage()) { geant.base('rage'); X.sons.jouer('rage'); if (W.rage) geant.dire(W.rage); }
        geant.humeur('touche', 900);
      });
    }

    function fin() {
      pause.oter();
      X.sons.jouer(etat.fini);
      if (etat.fini === 'gagne') { gagner(m, P.etoiles(etat), etat.xp); aller(m, 'o'); return; }
      const moqueur = A.geant(C.persos[m.contre || C.adversaire]);
      moqueur.base('moque');
      moqueur.dire(W.raille || W.pique());
      X.ambiance.jouer((W.ambiances || {})[m.decor] || null);
      vue.replaceChildren();
      append(vue, [h('div', { class: 'j-page sur-fond perdue' }, A.fond(m.decor), bandeau(m, 'Épreuve perdue'), h('div', { class: 'ring' }, h('div', { class: 'carte-q' }, h('p', { class: 'enonce' }, W.defaite), h('p', { class: 'j-petit' }, 'Il restait ' + Math.max(1, Math.round((etat.pv / etat.pvMax) * 100)) + ' % à ' + C.persos[m.contre || C.adversaire].nom + '.'), h('h2', null, 'Ce qui a coincé'),
        h('ul', { class: 'ratees' }, ratees.map((q) => h('li', null, h('strong', { html: rich(q.q) }), p(solution(q)), p(q.why)))),
        h('div', { class: 'j-actions' }, btn('Retenter', () => aller(m, 'e'), true), m.chrono ? null : btn('Relire le dossier', () => aller(m, 'd')))), moqueur.el))]);
      root.scrollTo(0, 0);
    }
    tour();
  }

  /* --- Atelier et lien --- */
  function atelier(vue, m) {
    if (camp().sujet) maj(() => ({ sujet: null }));
    const besoin = m.besoin || 0.7;
    const [deux, trois] = m.seuils || [0.85, 0.99];
    if (m.debut && cours.debut !== m.id) { S.update((s) => m.debut(s)); cours.debut = m.id; }
    const ok = () => m.score(S.state) >= besoin;
    const etoiles = (s) => Math.min(m.plafond ? m.plafond(S.state) : 3, s >= trois ? 3 : s >= deux ? 2 : 1);
    const etatTxt = h('p', { class: 'j-petit', role: 'status' });
    const valider = btn('Terminer la mission', () => { const s = Math.min(1, m.score(S.state)); X.sons.jouer('gagne'); gagner(m, etoiles(s), Math.round((m.gain || 60) * s)); cours.debut = null; aller(m, 'o'); }, true);
    const peindre = () => { const yes = ok(); if (valider.disabled !== !yes || !etatTxt.textContent) { valider.disabled = !yes; etatTxt.textContent = yes ? 'Objectif atteint. Tu peux terminer, ou viser mieux.' : 'Objectif : ' + m.objectif; } };
    peindre();
    const zone = h('div', { class: 'greffe' });
    append(vue, [h('div', { class: 'j-page' }, bandeau(m, 'Épreuve pratique'), h('div', { class: 'hud hud-pratique' }, etatTxt, valider), m.type === 'lien' ? h('div', { class: 'carte-q' }, p(m.consigne), h('p', null, h('a', { class: 'j-btn j-fort', href: m.route, onclick: () => maj(() => ({ sujet: m.id })) }, m.bouton))) : zone)]);
    if (m.type === 'atelier') { const [mode, ...reste] = m.route.slice(1).split('--'); X.modes[mode](zone, reste.join('--') || null); }
    const veille = setInterval(() => { if (valider.isConnected) peindre(); else clearInterval(veille); }, 400);
  }

  function gagner(m, etoiles, xp) {
    const old = faites()[m.id];
    maj((c) => ({ faites: { ...(c.faites || {}), [m.id]: { etoiles: Math.max(etoiles, (old && old.etoiles) || 0), xp: Math.max(xp, (old && old.xp) || 0) } }, dernier: { id: m.id, etoiles, xp, neuf: !old } }));
  }

  function butin(vue, m) {
    const d = camp().dernier || { etoiles: 1, xp: 0 };
    const total = P.xp(faites());
    const avant = P.grade(total - (d.neuf ? d.xp : 0), C.grades).nom;
    const g = P.grade(total, C.grades).nom;
    const suite = courante();
    const points = h('p', { class: 'butin-xp' });
    const g2 = P.grade(total, C.grades);
    const palier = C.grades.reduce((s, [seuil]) => (total >= seuil ? seuil : s), 0);
    const ami = A.geant(C.persos[W.allie]);
    ami.base('joie');
    ami.dire(C.persos[W.allie].nom + ' : ' + W.bravo[d.etoiles - 1]);
    A.compter(points, d.xp, (n) => '+' + n + ' points');
    [1, 2, 3].slice(0, d.etoiles).forEach((k) => setTimeout(() => { if (points.isConnected) X.sons.jouer('etoile', k); }, 250 + k * 320));
    if (d.etoiles === 3 || !suite) A.confettis();
    append(vue, [h('div', { class: 'j-page sur-fond' }, A.fond(m.decor), h('div', { class: 'ring gagnee' }, h('div', { class: 'butin' }, h('h1', null, 'Mission réussie'), stars(d.etoiles), points,
      g2.suivant ? h('div', { class: 'butin-barre' }, h('span', null, g2.nom), h('b', { 'aria-hidden': 'true' }, h('i', { style: { '--v': String((total - palier) / (g2.seuil - palier)) } })), h('span', null, 'encore ' + (g2.seuil - total))) : null,
      g !== avant ? h('p', { class: 'butin-grade' }, 'Nouveau grade : ', h('strong', null, g)) : null,
      m.prix ? h('div', { class: 'butin-prix' }, h('strong', null, m.prix[0]), p(m.prix[1])) : null,
      !suite ? h('div', { class: 'butin-prix' }, W.epilogue ? W.epilogue() : p(C.termine)) : null,
      h('div', { class: 'j-actions' }, suite ? h('a', { class: 'j-btn j-fort', href: '#campagne--' + suite.id }, 'Mission suivante : ' + suite.titre) : null, h('a', { class: 'j-btn', href: '#campagne' }, 'Voir la carte'), d.etoiles < 3 ? btn('Rejouer pour trois étoiles', () => aller(m, 'e')) : null)), ami.el))]);
  }

  function aller(m, phase) {
    cours = { id: m.id, phase, debut: cours.debut };
    const vue = document.getElementById('vue');
    vue.replaceChildren();
    montrer(vue, m);
    root.scrollTo(0, 0);
  }
  /** Avant un face-à-face : l'adversaire se présente, et le chrono attend le bouton. */
  function annonce(vue, m) {
    const adv = A.geant(C.persos[m.contre || C.adversaire]);
    adv.base('rage');
    adv.dire(W.defi || W.pique());
    const go = btn('Affronter', () => aller(m, 'e'), true);
    X.ambiance.jouer('tension');
    X.sons.jouer('boss');
    append(vue, [h('div', { class: 'j-page sur-fond boss' }, A.fond(m.decor), h('div', { class: 'annonce' }, adv.el, h('div', { class: 'annonce-texte' }, h('p', null, 'Face-à-face'), h('h1', null, m.titre),
      h('p', null, (m.n || 8) + ' épreuves, tout le programme de l\'acte, ' + (camp().libre ? 'sans chrono.' : CHRONO + ' secondes par question, davantage pour les défis. Le temps part quand tu appuies.')), prepa(m), h('div', { class: 'j-actions' }, go, h('a', { class: 'j-lien', href: '#campagne' }, 'Pas encore')))))]);
    setTimeout(() => go.focus({ preventScroll: true }), 0);
  }

  function montrer(vue, m) {
    const f = cours.phase;
    document.documentElement.classList.toggle('en-mission', f !== 'b');
    if (f === 'i') X.scene.jouer(vue, { mission: m, phase: 'i', fin: () => aller(m, m.type !== 'duel' ? 'e' : m.chrono ? 'a' : 'd') });
    else if (f === 'a') annonce(vue, m);
    else if (f === 'd') dossier(vue, m);
    else if (f === 'e') (m.type === 'duel' ? duel : atelier)(vue, m);
    else if (f === 'o') X.scene.jouer(vue, { mission: m, phase: 'o', fin: () => aller(m, 'b') });
    else butin(vue, m);
  }

  root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'Enter' && !/^(BUTTON|A)$/.test(e.target.tagName)) {
      const ok = document.querySelector('.arene .j-fort:not(:disabled)');
      if (ok) { e.preventDefault(); ok.click(); }
      return;
    }
    if (!/^[1-9]$/.test(e.key)) return;
    const b = document.querySelectorAll('.arene .rep')[Number(e.key) - 1];
    if (b && !b.disabled) b.click();
  });

  /** Bandeau de l'accueil : la mission en cours, à un clic. */
  function banniere() {
    const m = courante();
    const n = Object.keys(faites()).length;
    return h('section', { class: 'banniere', 'aria-labelledby': 'ban' }, h('div', { class: 'aff-decor', html: X.decor((m || C.missions[0]).decor), 'aria-hidden': 'true' }),
      h('div', { class: 'aff-texte' }, h('h2', { id: 'ban' }, C.titre), h('p', null, n ? (m ? 'Mission ' + (C.missions.indexOf(m) + 1) + ' sur ' + C.missions.length + ' : ' + m.titre + '.' : C.termine) : C.pitch),
        h('p', null, h('a', { class: 'j-btn j-fort', href: m && n ? '#campagne--' + m.id : '#campagne' }, n ? (m ? 'Reprendre la partie' : 'Revoir la carte') : 'Jouer la campagne'))));
  }

  /* Hors d'une mission, la voix et l'ambiance se taisent et le menu revient. La hauteur du menu cale le bandeau collant. */
  root.addEventListener('hashchange', () => { X.sons.taire(); X.ambiance.jouer(null); document.documentElement.classList.remove('en-mission'); });
  const barre = document.querySelector('.bar');
  if (barre && root.ResizeObserver) new root.ResizeObserver(() => document.documentElement.style.setProperty('--j-barre', barre.offsetHeight + 'px')).observe(barre);

  X.jeu = { banniere };
  X.modes = X.modes || {};
  X.modes.campagne = (vue, id) => {
    const k = C.missions.findIndex((m) => m.id === id);
    if (k < 0 || P.etat(C.missions, faites())[k] === 'close') { carte(vue); return; }
    const m = C.missions[k];
    /* Un exercice ou un sujet commencé se reprend là où il était, sans rejouer la scène. */
    if (cours.id !== m.id) cours = { id: m.id, phase: m.type === 'duel' && reprise(m) ? 'e' : 'i' };
    if (cours.phase === 'b' || cours.phase === 'o') cours.phase = 'i';
    montrer(vue, m);
  };
})(window);
