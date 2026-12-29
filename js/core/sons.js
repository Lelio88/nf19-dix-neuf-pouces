/**
 * sons.js — Les bruitages, fabriqués par le navigateur, la lecture des voix et leurs réglages.
 *
 * jouer(nom, n)       : 'juste', 'faux', 'serie', 'coup', 'tic', 'boss', 'rage', 'etoile', 'gagne', 'perdu'
 * dire(id, suivi)     : lit audio/<id>.mp3 ; suivi = { depart(durée), fin() }
 * preparer(id)        : charge d'avance la réplique suivante
 * bouton(), volumes() : l'interrupteur du son, et les trois curseurs (voix, bruitages, ambiance)
 *
 * Choix : chaque site a son timbre (X.monde.timbre = { onde, ton, coup }) ; un même bruitage varie un
 * peu à chaque fois, pour ne pas lasser. Un navigateur refuse tout son avant le premier geste : la
 * réplique et l'ambiance attendent alors ce geste, au lieu de disparaître en silence.
 * Invariant : une seule voix à la fois, et aucune erreur de son ne bloque le jeu.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const FORCE = { effets: 3, ambiance: 1 };
  const VOLUMES = { voix: ['Voix', 1], effets: ['Bruitages', 0.8], ambiance: ['Ambiance', 0.7] };
  let ctx = null;
  let bus = {};
  let voix = null;
  const camp = () => X.store.state.camp;
  const actif = () => camp().son !== false;
  const volume = (k) => { const v = (camp().vol || {})[k]; return typeof v === 'number' ? v : VOLUMES[k][1]; };

  function regler() {
    ['effets', 'ambiance'].forEach((k) => { if (bus[k]) bus[k].gain.value = actif() ? FORCE[k] * volume(k) : 0; });
    if (voix) voix.volume = volume('voix');
  }
  function contexte() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      /* Un limiteur : plusieurs bruitages à la fois ne saturent pas. */
      const fin = ctx.createDynamicsCompressor();
      fin.threshold.value = -9; fin.ratio.value = 12; fin.attack.value = 0.002;
      fin.connect(ctx.destination);
      ['effets', 'ambiance'].forEach((k) => { bus[k] = ctx.createGain(); bus[k].connect(fin); });
      regler();
    }
    return ctx;
  }
  const reveiller = () => { if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); };
  ['pointerdown', 'keydown'].forEach((e) => root.addEventListener(e, reveiller, true));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else reveiller(); });

  /* --- Bruitages --- */
  const hasard = (a, b) => a + Math.random() * (b - a);
  function note(freq, debut, duree, type, vol, vers) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.12, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(bus.effets);
    o.start(t);
    o.stop(t + duree);
  }
  let grain = null;
  function souffle(debut, duree, f0, f1, vol, q) {
    if (!grain) { grain = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = grain.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    s.buffer = grain; s.loop = true;
    f.type = 'bandpass'; f.Q.value = q || 1.2;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + duree);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(f).connect(g).connect(bus.effets);
    s.start(t, Math.random() * 0.5);
    s.stop(t + duree);
  }
  /** Le bruit d'un coup porté, propre à chaque monde. */
  const COUPS = {
    eclair: () => { souffle(0, 0.2, 5200, 500, 0.24); note(hasard(850, 1000), 0, 0.17, 'sawtooth', 0.07, 90); note(74, 0.02, 0.24, 'sine', 0.22, 40); },
    tampon: () => { note(150, 0, 0.15, 'sine', 0.3, 48); souffle(0, 0.07, hasard(1500, 2000), 480, 0.32, 0.8); souffle(0.09, 0.05, 900, 500, 0.08); },
    goutte: () => { note(hasard(300, 360), 0, 0.13, 'sine', 0.2, 1250); note(hasard(480, 560), 0.09, 0.15, 'sine', 0.14, 1700); souffle(0, 0.22, 700, 1900, 0.08, 2); },
  };
  const accord = (l, pas, duree, vol) => { const t = X.monde.timbre || {}; l.forEach((f, i) => note(f * (t.ton || 1), i * pas, duree, t.onde || 'triangle', vol || 0.11)); };
  const JUSTES = [[660, 990], [587, 880], [698, 1047]];
  const SONS = {
    juste: () => accord(JUSTES[Math.floor(Math.random() * JUSTES.length)], 0.075, 0.2),
    serie: (n) => { const k = 2 ** (Math.min(7, Math.max(0, (n || 3) - 3)) / 12); accord([523, 659, 784, 1047].map((f) => f * k), 0.055, 0.22); },
    faux: () => { note(hasard(185, 205), 0, 0.24, 'sawtooth', 0.08, 110); note(82, 0.03, 0.34, 'sine', 0.24, 45); souffle(0, 0.16, 700, 160, 0.2, 0.7); },
    coup: () => (COUPS[(X.monde.timbre || {}).coup] || COUPS.eclair)(),
    tic: () => note(1150, 0, 0.045, 'square', 0.05),
    boss: () => { [55, 82.5, 110].forEach((f) => note(f, 0, 1.3, 'sawtooth', 0.09)); note(65, 0, 0.8, 'sine', 0.3, 32); souffle(0, 1.1, 3000, 300, 0.13, 0.5); note(116.5, 0.5, 0.9, 'sawtooth', 0.08); },
    rage: () => { souffle(0, 0.7, 300, 2600, 0.2, 0.8); note(90, 0, 0.7, 'sawtooth', 0.13, 190); note(196, 0.5, 0.35, 'square', 0.05, 98); },
    etoile: (n) => { const f = [784, 988, 1319][(n || 1) - 1]; accord([f, f * 1.5], 0.05, 0.4, 0.12); },
    gagne: () => { accord([392, 523, 659, 784], 0.1, 0.34); accord([523, 659, 784, 1047], 0.0, 0.05, 0.02); [523, 659, 784, 1047].forEach((f) => note(f * ((X.monde.timbre || {}).ton || 1), 0.42, 0.9, 'triangle', 0.07)); note(131, 0.42, 0.9, 'sine', 0.16); },
    perdu: () => { [330, 277, 220, 165].forEach((f, i) => note(f, i * 0.17, 0.42, 'sine', 0.16)); note(65, 0.68, 0.9, 'sine', 0.25, 36); },
  };
  function jouer(nom, n) {
    if (!actif() || !SONS[nom]) return;
    try { if (!contexte()) return; reveiller(); SONS[nom](n); } catch (e) { ctx = null; bus = {}; grain = null; }
  }

  /* --- Voix --- */
  function taire() { if (voix) { const a = voix; voix = null; a.pause(); a.dispatchEvent(new Event('tue')); } }

  const connue = (id) => !!(X.voix || {})[id];
  let reserve = null;
  function preparer(id) {
    if (!actif() || !connue(id)) return;
    reserve = { id, a: new Audio('audio/' + id + '.mp3') };
    reserve.a.preload = 'auto';
  }

  /** Lit le doublage d'une réplique. Rend false quand il n'y en a pas. */
  function dire(id, suivi) {
    taire();
    if (!actif() || !connue(id)) return false;
    const a = reserve && reserve.id === id ? reserve.a : new Audio('audio/' + id + '.mp3');
    const s = suivi || {};
    voix = a;
    a.volume = volume('voix');
    a.addEventListener('playing', () => { if (voix !== a) return; X.ambiance.baisser(true); if (s.depart) s.depart(a.duration); }, { once: true });
    ['ended', 'tue', 'error'].forEach((e) => a.addEventListener(e, () => { if (!voix || voix === a) X.ambiance.baisser(false); if (s.fin) s.fin(); }, { once: true }));
    const lancer = () => a.play();
    lancer().catch((err) => {
      if (!err || err.name !== 'NotAllowedError') return;
      const geste = () => { ['pointerdown', 'keydown'].forEach((e) => root.removeEventListener(e, geste, true)); if (voix === a) lancer().catch(() => {}); };
      ['pointerdown', 'keydown'].forEach((e) => root.addEventListener(e, geste, true));
    });
    return true;
  }

  /* --- Réglages --- */
  function bouton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'j-lien j-son';
    const peindre = () => { b.textContent = actif() ? 'Couper le son' : 'Remettre le son'; };
    b.addEventListener('click', () => {
      X.store.update((s) => { s.camp = { ...s.camp, son: s.camp.son === false }; });
      if (!actif()) taire();
      regler();
      peindre();
      document.querySelectorAll('.j-son').forEach((x) => { x.textContent = b.textContent; });
    });
    peindre();
    return b;
  }

  function volumes() {
    const { h } = X.util;
    return h('div', { class: 'volumes' }, Object.entries(VOLUMES).map(([k, [nom]]) => h('label', null, h('span', null, nom),
      h('input', { type: 'range', min: '0', max: '1', step: '0.1', value: String(volume(k)), onchange: (e) => {
        const v = Number(e.target.value);
        X.store.update((s) => { s.camp = { ...s.camp, vol: { ...(s.camp.vol || {}), [k]: v } }; });
        regler();
        if (k !== 'voix') jouer('juste');
      } }))));
  }

  X.sons = { jouer, dire, taire, preparer, actif, bouton, volumes, contexte, bus: (k) => bus[k] };
})(window);
