/**
 * feuille.js — La feuille A4 recto verso autorisée au final, à composer puis imprimer.
 *
 * Les pages affichées sont celles qui sortent de l'imprimante : même taille (210 × 297
 * mm), mêmes colonnes. Ce qui déborde à l'écran déborderait sur le papier, d'où la
 * mesure après chaque changement. Les notes de l'élève sont insérées comme texte brut.
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const { h, append, rich } = NF.util;
  const { head, note, FAM } = NF.ui;
  const S = NF.store;
  const SIZES = [[6.5, 'Petit'], [7, 'Moyen'], [7.5, 'Grand'], [8.5, 'Très grand']];
  const size = () => S.state.sheet.size || 7;

  const SIDES = ['Recto', 'Verso'];
  const rank = (id) => NF.feuille.findIndex((s) => s.id === id) + 1;
  const kept = () => NF.feuille.filter((s) => !S.state.sheet.hidden[s.id]);
  /** Dans du code, on ne coupe la ligne qu'aux espaces : « -l » ne doit pas devenir « - / l ». */
  const text = (s) => rich(s).replace(/<code>(.*?)<\/code>/g, (_, c) => '<code>' + c.split(' ').map((t) => '<span>' + t + '</span>').join(' ') + '</code>');
  const row = (tag, cells) => h('tr', null, cells.map((c) => h(tag, { html: text(c) })));
  const line = (l) => (typeof l === 'string' ? h('p', { html: text(l) })
    : h('table', null, h('thead', null, row('th', l.head)), h('tbody', null, l.rows.map((r) => row('td', r)))));
  const section = (s) => h('section', { class: 'crib fam-' + s.fam }, h('h3', null, h('b', null, String(rank(s.id))), s.title), s.lines.map(line));

  /** Bandeau de tête : ce que contient chaque face, par numéros. */
  function strip(n) {
    const part = (fam, page) => {
      const ids = NF.feuille.filter((s) => s.page === page && s.fam === fam).map((s) => rank(s.id));
      return ids.length ? h('span', { class: 'fam-' + fam }, FAM[fam] + ' ' + ids[0] + '\u2013' + ids[ids.length - 1]) : null;
    };
    const side = (page) => [h('b', null, SIDES[page - 1]), Object.keys(FAM).map((f) => part(f, page))];
    return h('div', { class: 'strip' }, h('strong', null, 'NF19'), side(n), h('i', null), side(3 - n));
  }

  function index() {
    const shown = kept().map((s) => s.id);
    return h('section', { class: 'crib index' }, h('h3', null, 'Index : mot → n° de section'),
      h('p', null, NF.index.filter(([, id]) => shown.includes(id)).map(([word, id]) => h('span', null, word + '\u00a0', h('b', null, String(rank(id)))))));
  }
  function mine() {
    const lines = S.state.sheet.notes.split('\n').filter((l) => l.trim());
    return lines.length ? h('section', { class: 'crib mine' }, h('h3', null, 'Mes ajouts'), lines.map((l) => h('p', null, l))) : null;
  }

  function page(n) {
    const side = n === 1 ? 'recto' : 'verso';
    return h('div', { class: 'a4-scroll', tabindex: '0', role: 'region', 'aria-label': 'Aperçu du ' + side }, h('div', { class: 'a4', style: { '--crib': size() + 'pt' } }, strip(n), h('div', { class: 'cols' }, kept().filter((s) => s.page === n).map(section), n === 2 ? [mine(), index()] : null)));
  }

  /** Les colonnes ont une hauteur fixe : un texte trop long crée une colonne de plus, hors page. */
  const overflows = (el) => { const c = el.querySelector('.cols'); return c.scrollWidth > c.clientWidth + 2 || c.scrollHeight > c.clientHeight + 2; };

  function controls(repaint) {
    const save = (patch) => { S.update((s) => { s.sheet = { ...s.sheet, ...patch }; }); repaint(); };
    const notes = h('textarea', { class: 'field', id: 'ajouts', rows: '6', oninput: () => save({ notes: notes.value }) });
    notes.value = S.state.sheet.notes;
    const sizes = h('select', { class: 'field', id: 'corps', onchange: () => save({ size: Number(sizes.value) }) }, SIZES.map(([v, label]) => h('option', { value: String(v) }, label + ' (' + String(v).replace('.', ',') + ' pt)')));
    sizes.value = String(size());
    const toggle = (s) => {
      const box = h('input', { type: 'checkbox', onchange: () => save({ hidden: { ...S.state.sheet.hidden, [s.id]: !box.checked } }) });
      box.checked = !S.state.sheet.hidden[s.id];
      return h('label', { class: 'toggle' }, box, s.title);
    };
    return h('form', { class: 'sheet-form', onsubmit: (e) => e.preventDefault() },
      h('div', null, h('label', { for: 'ajouts' }, 'Mes ajouts, une idée par ligne'), notes, h('label', { for: 'corps' }, 'Taille du texte'), sizes),
      [1, 2].map((n) => h('fieldset', null, h('legend', null, n === 1 ? 'Recto' : 'Verso'), NF.feuille.filter((s) => s.page === n).map(toggle))));
  }

  NF.modes = NF.modes || {};
  NF.modes.feuille = (view) => {
    const status = h('div', { role: 'status' });
    const pages = h('div', { class: 'pages' });
    const repaint = () => {
      pages.replaceChildren(page(1), page(2));
      const over = [...pages.children].map((el, i) => (overflows(el) ? ['recto', 'verso'][i] : null)).filter(Boolean);
      status.replaceChildren(over.length ? note('ko', 'Ça déborde', 'Le ' + over.join(' et le ') + (over.length > 1 ? ' dépassent' : ' dépasse') + ' de la page. Retire une section ou réduis le texte.') : note('ok', 'Ça tient', 'Tout entre sur une feuille recto verso.'));
    };
    append(view, [h('div', { class: 'no-print' }, head('Ma feuille A4', "La seule aide autorisée au final. Retire ce que tu sais déjà et ajoute tes erreurs."),
      controls(repaint), status,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn btn-main', onclick: () => root.print() }, 'Imprimer'), h('span', { class: 'small' }, 'Recto verso, échelle 100\u00a0%, sans marges ni en-têtes.'))), pages]);
    repaint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (pages.isConnected) repaint(); });
  };
})(window);
