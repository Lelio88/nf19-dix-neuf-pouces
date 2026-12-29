/**
 * sons.js — Les bruitages, fabriqués par le navigateur, et la lecture des voix.
 *
 * jouer(nom)          : 'juste', 'faux', 'serie', 'gagne', 'perdu'
 * dire(id, suivi)     : lit audio/<id>.mp3 ; suivi = { depart(durée), fin() }
 * preparer(id)        : charge d'avance la réplique suivante
 * bouton()            : l'interrupteur du son, le même sur la carte, en scène et en épreuve
 *
 * Choix : un navigateur refuse de lire une voix avant le premier geste (page rechargée au milieu
 * d'une scène). La réplique attend alors ce geste, au lieu de disparaître en silence.
 * Invariant : une seule voix à la fois, et aucune erreur de son ne bloque le jeu.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const FORCE = 3;
  let ctx = null;
  let effets = null;
  let voix = null;
  const actif = () => X.store.state.camp.son !== false;

  function ouvrir() {
    if (!ctx) {
      ctx = new (root.AudioContext || root.webkitAudioContext)();
      effets = ctx.createGain();
      effets.gain.value = FORCE;
      effets.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function note(freq, debut, duree, type, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    o.type = type || 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.12, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(effets);
    o.start(t);
    o.stop(t + duree);
  }
  const SONS = {
    juste: () => { note(660, 0, 0.14); note(990, 0.08, 0.2); },
    faux: () => { note(196, 0, 0.22, 'sawtooth', 0.07); note(147, 0.1, 0.3, 'sawtooth', 0.07); },
    serie: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.06, 0.2)),
    gagne: () => [392, 523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.4)),
    perdu: () => [330, 277, 220, 165].forEach((f, i) => note(f, i * 0.16, 0.4, 'sine', 0.14)),
  };
  function jouer(nom) {
    if (!actif() || !SONS[nom]) return;
    try { ouvrir(); SONS[nom](); } catch (e) { ctx = null; }
  }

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
    a.addEventListener('playing', () => { if (voix === a && s.depart) s.depart(a.duration); }, { once: true });
    ['ended', 'tue', 'error'].forEach((e) => a.addEventListener(e, () => { if (s.fin) s.fin(); }, { once: true }));
    const lancer = () => a.play();
    lancer().catch((err) => {
      if (!err || err.name !== 'NotAllowedError') return;
      const geste = () => { ['pointerdown', 'keydown'].forEach((e) => root.removeEventListener(e, geste, true)); if (voix === a) lancer().catch(() => {}); };
      ['pointerdown', 'keydown'].forEach((e) => root.addEventListener(e, geste, true));
    });
    return true;
  }

  function bouton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'j-lien j-son';
    const peindre = () => { b.textContent = actif() ? 'Couper le son' : 'Remettre le son'; };
    b.addEventListener('click', () => {
      X.store.update((s) => { s.camp = { ...s.camp, son: s.camp.son === false }; });
      if (!actif()) taire();
      document.querySelectorAll('.j-son').forEach((x) => { x.textContent = b.textContent; });
      peindre();
    });
    peindre();
    return b;
  }

  X.sons = { jouer, dire, taire, preparer, actif, bouton };
})(window);
