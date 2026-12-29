/**
 * sons.js — Bruitages synthétisés et doublage des répliques.
 *
 * Tout le son dépend de state.camp.son (actif par défaut). Un doublage absent ou refusé par le
 * navigateur n'est pas une erreur : la scène se joue en texte.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  let ctx = null;
  let voix = null;
  const actif = () => X.store.state.camp.son !== false;

  function note(freq, debut, duree, type, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    o.type = type || 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(ctx.destination);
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
    if (!actif()) return;
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      SONS[nom]();
    } catch (e) { ctx = null; }
  }

  function taire() { if (voix) { voix.pause(); voix = null; } }
  /** Lit le doublage d'une réplique ; fin() est appelée quand il s'achève. */
  function dire(id, fin) {
    taire();
    if (!actif() || !(X.voix || {})[id]) return false;
    const a = new Audio('audio/' + id + '.mp3');
    voix = a;
    a.addEventListener('ended', () => { if (voix === a && fin) fin(); });
    a.play().catch(() => {});
    return true;
  }

  X.sons = { jouer, dire, taire, actif };
})(window);
