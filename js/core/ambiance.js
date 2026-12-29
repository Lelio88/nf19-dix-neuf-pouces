/**
 * ambiance.js — Le fond sonore de chaque lieu, fabriqué par le navigateur (aucun fichier).
 *
 *   jouer(nom)     : 'ronron' (machines), 'vent', 'eau', 'salle', 'nuit', 'aube', 'tension' ; null = silence
 *   baisser(oui)   : passe sous une voix, puis remonte
 *   recette(ctx, sortie, nom) : pose les sources et rend ce qu'il faut arrêter ; sert aussi à la
 *                    mesure du niveau hors ligne (OfflineAudioContext)
 *
 * Choix : des bruits filtrés qui respirent lentement plutôt qu'une boucle mélodique, qui lasserait
 * en révisant. Le niveau vise environ 15 dB sous les voix.
 * Invariant : une seule ambiance à la fois ; changer de lieu fond l'une dans l'autre.
 */
(function (root) {
  'use strict';
  const X = (root.NF19 = root.NF19 || {});
  const FONDU = 1.2;
  const SOUS_VOIX = 0.3;
  /* Ramène les lieux les plus chargés au niveau des autres (environ -32 dB). */
  const DOSAGE = { ronron: 0.65, salle: 0.7, tension: 0.6 };

  function bruit(ctx, brun) {
    const n = ctx.sampleRate * 5;
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; v = brun ? (v + 0.02 * w) / 1.02 : w * 0.3; d[i] = brun ? v * 3.5 : v; }
    /* Raccord : la fin rejoint le début, la boucle ne claque pas. */
    const f = Math.floor(ctx.sampleRate * 0.2);
    for (let i = 0; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f);
    return b;
  }

  function recette(ctx, cible, nom) {
    const sortie = ctx.createGain();
    sortie.gain.value = DOSAGE[nom] || 1;
    sortie.connect(cible);
    const sources = [];
    const partir = (s) => { s.start(); sources.push(s); return s; };
    const gain = (v, vers) => { const g = ctx.createGain(); g.gain.value = v; g.connect(vers || sortie); return g; };
    const onde = (f, v, type, vers) => { const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = f; o.connect(gain(v, vers)); return partir(o); };
    /** Fait varier un réglage lentement : une respiration, jamais un rythme. */
    const respirer = (param, f, ampleur) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; g.gain.value = ampleur; o.connect(g).connect(param); partir(o); };
    const souffle = (brun, type, f, q, v) => {
      const s = ctx.createBufferSource();
      const filtre = ctx.createBiquadFilter();
      s.buffer = bruit(ctx, brun); s.loop = true;
      filtre.type = type; filtre.frequency.value = f; filtre.Q.value = q;
      const g = gain(v);
      s.connect(filtre).connect(g);
      partir(s);
      return { filtre, g };
    };
    const nappe = (notes, v) => notes.forEach((f, i) => { const g = gain(v); onde(f, 0.5, 'triangle', g); onde(f * 1.004, 0.5, 'sine', g); respirer(g.gain, 0.05 + i * 0.017, v * 0.6); });
    const LIEUX = {
      ronron: () => { onde(50, 0.05); onde(100, 0.02); onde(151, 0.008, 'triangle'); souffle(true, 'lowpass', 420, 0.5, 0.2); const a = souffle(false, 'bandpass', 2600, 1.2, 0.025); respirer(a.g.gain, 0.07, 0.01); },
      vent: () => { const a = souffle(true, 'bandpass', 420, 1.4, 0.5); respirer(a.filtre.frequency, 0.06, 190); respirer(a.g.gain, 0.09, 0.22); const b = souffle(false, 'bandpass', 1300, 5, 0.05); respirer(b.filtre.frequency, 0.043, 420); respirer(b.g.gain, 0.11, 0.035); },
      eau: () => { const a = souffle(false, 'bandpass', 900, 0.7, 0.07); respirer(a.filtre.frequency, 0.23, 220); const b = souffle(false, 'highpass', 3200, 0.5, 0.022); respirer(b.g.gain, 0.31, 0.01); souffle(true, 'lowpass', 300, 0.5, 0.16); },
      salle: () => { souffle(true, 'lowpass', 260, 0.4, 0.26); onde(98, 0.012, 'triangle'); nappe([146.8, 220], 0.012); },
      nuit: () => { nappe([110, 164.8, 246.9], 0.024); souffle(true, 'lowpass', 340, 0.4, 0.14); },
      aube: () => { nappe([130.8, 196, 261.6, 329.6], 0.022); souffle(true, 'lowpass', 500, 0.4, 0.1); },
      tension: () => { onde(55, 0.07, 'triangle'); const g = gain(0.03); onde(82.4, 1, 'sawtooth', g); respirer(g.gain, 1.6, 0.026); const b = souffle(true, 'lowpass', 240, 1, 0.3); respirer(b.g.gain, 1.6, 0.2); },
    };
    if (LIEUX[nom]) LIEUX[nom]();
    return () => sources.forEach((s) => { try { s.stop(); } catch (e) { /* déjà arrêtée */ } });
  }

  let en = null;
  let sousVoix = false;
  const niveau = () => (sousVoix ? SOUS_VOIX : 1);
  function glisser(param, v, ctx, duree) { const t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + duree); }

  function jouer(nom) {
    if (en && en.nom === nom) return;
    const ctx = X.sons.contexte();
    if (en) { const vieux = en; en = null; glisser(vieux.g.gain, 0, ctx, FONDU); setTimeout(() => { vieux.arreter(); vieux.g.disconnect(); }, FONDU * 1000 + 100); }
    if (!nom || !ctx) return;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(X.sons.bus('ambiance'));
    en = { nom, g, arreter: recette(ctx, g, nom) };
    glisser(g.gain, niveau(), ctx, FONDU);
  }
  function baisser(oui) { sousVoix = oui; if (en) glisser(en.g.gain, niveau(), X.sons.contexte(), oui ? 0.25 : 0.8); }

  X.ambiance = { jouer, baisser, recette };
})(typeof window !== 'undefined' ? window : globalThis);
