'use strict';
/* Printable chapters, catechism cards and family sheets. Uses the texts and helpers in app.js, which calls printView. */
const SITE = 'www.theconfession.org';
const TEST = 'A human summary, to be tested by Scripture.';

const PRINT = {
  chapter: {
    tab: 'Chapters', label: 'Chapter', first: () => String(store.get('at', 0) || 1),
    lead: 'A chapter to read with your Bible open, alone or with others.',
    choices: () => [...conf.map(c => [String(c.n), `${c.n}. ${c.title}`]), ['all', 'All 32 chapters']],
    title: v => v === 'all' ? 'The 1689 Confession' : `The 1689 Confession, chapter ${v}`,
    options: [['full', 'Write the Scripture passages out in full'], ['large', 'Larger print']],
    tip: () => 'The references are printed under each paragraph, so you can look them up together.',
    sheets: v => (v === 'all' ? conf : [conf[v - 1]]).map(chapterSheet).join('')
  },
  cards: {
    tab: 'Catechism cards', label: 'Questions', first: () => 'family',
    lead: 'Questions and answers from the Baptist Catechism, to cut out and learn by heart.',
    choices: () => [['family', 'The 26 questions for families'], ...CATG.map(([g, a, b], i) => [String(i + 1), `${g} (${a} to ${b})`]), ['all', `All ${cat.length} questions`]],
    title: () => 'Baptist Catechism cards',
    options: [['fold', 'Print on one side and fold']],
    tip: () => store.get('p-fold', false) ? 'Cut along the lines, then fold each strip down the middle.' : 'Print on both sides, flipped on the long edge, at 100% or actual size. Then cut along the lines.',
    sheets: cardSheets
  },
  family: {
    tab: 'Family sheets', label: 'Week', first: () => String(Math.min(store.get('week', 0), fam.length - 1) + 1),
    lead: 'One page a week for the kitchen table, with room for children to write or draw.',
    choices: () => [...fam.map(([, n], i) => [String(i + 1), `${i + 1}. ${byQ[n].q}`]), ['list', 'A checklist of all 26 weeks'], ['all', 'All 26 weeks, with the checklist']],
    title: v => v === 'all' || v === 'list' ? '26 weeks of questions for families' : `Family sheet, week ${v}`,
    options: [], tip: () => '',
    sheets: v => v === 'list' ? checklist() : v === 'all' ? checklist() + fam.map((_, i) => familySheet(i)).join('') : familySheet(v - 1)
  }
};

const foot = t => `<p class="src">${t} ${SITE}</p>`;

function chapterSheet(c) {
  const full = store.get('p-full', false);
  const passage = ([label, b, ch, vs]) => {
    const rows = vs.map(v => verses.get(`${b} ${ch}:${v}`));
    const text = rows.map((v, i) => v?.[1] ? `${vs.length > 1 ? `<sup>${vs[i]}</sup>` : ''}${esc(v[1])}` : '').join(' ').trim();
    return `<p><b>${esc(label)}</b> ${text}${rows.filter(v => v?.[2]).map(v => ` <i>${esc(v[2])}</i>`).join('')}</p>`;
  };
  const para = (p, i) => {
    const proofs = []; // [letter, refs]
    const text = p.map(([s, refs]) => {
      if (!refs.length) return esc(s);
      const l = String.fromCharCode(97 + proofs.length); proofs.push([l, refs]);
      return `<sup>${l}</sup>${esc(s)}`;
    }).join('');
    const list = !proofs.length ? '' : full
      ? `<div class="pfull">${proofs.map(([l, refs]) => `<div><i>${l}</i><div>${refs.map(passage).join('')}</div></div>`).join('')}</div>`
      : `<p class="prefs">${proofs.map(([l, refs]) => `<span><i>${l}</i> ${refs.map(r => esc(r[0])).join('; ')}</span>`).join(' ')}</p>`;
    return `<div class="pp"><b>${i + 1}</b><div><p class="pt">${text}</p>${list}</div></div>`;
  };
  return `<article class="paper chapter ${store.get('p-large', false) ? 'large' : ''}">
    <header><p>The 1689 Confession, chapter ${c.n}</p><h2>${esc(c.title)}</h2><p class="sum">${esc(c.sum)}</p></header>
    <p class="test">${DIFFER[c.n] ? `<b>Christians differ here</b> on ${DIFFER[c.n]}. Weigh the chapter by Scripture, and hold your view with love for those who see it otherwise.` : 'The Confession has authority only as far as Scripture supports it. Weigh each phrase by the passages behind it.'}</p>
    ${c.paras.map(para).join('')}
    <section class="end"><h3>To ponder and pray over</h3><p>${esc(c.ask)}</p></section>
    ${c.words.length ? `<section class="end"><h3>Old words in this chapter</h3><p>${c.words.map(([w, m]) => `<i>${esc(w)}</i>: ${esc(m)}`).join('. ')}.</p></section>` : ''}
    ${foot(`The introduction, the note above the text, the question and the word list are modern additions, not part of the Confession.${full ? ' Scripture is from the Berean Standard Bible, public domain.' : ''}`)}</article>`;
}

function cardSheets(v) {
  const fold = store.get('p-fold', false), per = fold ? 4 : 8;
  const [, a, b] = CATG[v - 1] ?? [];
  const qs = v === 'family' ? fam.map(f => byQ[f[1]]) : v === 'all' ? cat : cat.filter(q => q.n >= a && q.n <= b);
  const front = q => q ? `<div class="card q"><small>Baptist Catechism</small><h3>${esc(q.q)}</h3><small>Question ${q.n}</small></div>` : '<div class="card none"></div>';
  const back = q => {
    if (!q) return '<div class="card none"></div>';
    const refs = q.r.map(r => esc(r[0])).join('; '), len = q.a.length + refs.length;
    return `<div class="card a ${len > 420 ? 'xs' : len > 270 ? 's' : ''}"><small>Answer ${q.n}</small><p>${esc(q.a)}</p><small>${refs}</small></div>`;
  };
  const page = (cls, cells) => `<section class="paper cards ${cls}"><div class="grid">${cells.join('')}</div>${foot(`The Baptist Catechism. ${TEST}`)}</section>`;
  let out = '';
  for (let i = 0; i < qs.length; i += per) {
    const set = Array.from({ length: per }, (_, k) => qs[i + k]);
    if (fold) out += page('fold', set.flatMap(q => q ? [front(q), back(q)] : []));
    // The backs swap columns, so that each answer lands behind its own question.
    else out += page('front', set.map(front)) + page('back', set.map((_, k) => back(set[k ^ 1])));
  }
  return out;
}

function familySheet(i) {
  const [g, n, ref, key] = fam[i], q = byQ[n];
  return `<article class="paper family"><p class="wkno">Week ${i + 1} of ${fam.length}: ${esc(g)}</p>
    <h2>${esc(q.q)}</h2><p class="fa">${esc(q.a)}</p>
    <blockquote>${esc(verses.get(key)[1])}<cite>${esc(ref)}</cite></blockquote>
    <ol><li><b>Ask</b> Read the question and let everyone try to answer.</li><li><b>Learn</b> Say the answer together, a phrase at a time.</li><li><b>Read</b> Open your Bible at ${esc(ref)} and talk about one word in it.</li><li><b>Pray</b> Thank God for what you have learned.</li></ol>
    <div class="draw"><p>Draw or write something you learned</p></div>
    <div class="line"><p>We want to thank God for</p></div>
    ${foot(`Question ${n} of the Baptist Catechism. ${TEST} Scripture: Berean Standard Bible.`)}</article>`;
}

const checklist = () => `<article class="paper family list"><p class="wkno">The Baptist Catechism at home</p><h2>Our 26 weeks</h2>
  <p class="sum">Tick each question when you can answer it together.</p>
  <ol>${fam.map(([, n, ref]) => `<li><span>${esc(byQ[n].q)}</span><small>${esc(ref)}</small></li>`).join('')}</ol>${foot(`Questions from the Baptist Catechism. ${TEST}`)}</article>`;

function printView(kind, v) {
  if (!PRINT[kind]) kind = 'chapter';
  const k = PRINT[kind], choices = k.choices();
  if (!choices.some(c => c[0] === v)) v = k.first();
  main.innerHTML = `<section class="band printer"><div class="in"><h1 tabindex="-1">Print and put the screen away</h1><p class="lead">${k.lead}</p>
    <nav class="tabs" aria-label="What to print">${Object.entries(PRINT).map(([id, x]) => `<a href="#print-${id}" ${id === kind ? 'aria-current="page"' : ''}>${x.tab}</a>`).join('')}</nav>
    <div class="row"><label class="row">${k.label} <select id="pick">${choices.map(([id, t]) => `<option value="${id}" ${id === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    ${k.options.map(([id, t]) => `<label class="opt"><input type="checkbox" data-opt="${id}" ${store.get('p-' + id, false) ? 'checked' : ''}> ${t}</label>`).join('')}
    <button class="btn main" id="go">Print or save as PDF</button></div><p class="tip" id="tip" aria-live="polite"></p></div></section>
    <section class="band sheets" aria-label="Preview"><div id="sheets"></div></section>`;
  const box = $('#sheets');
  const draw = () => {
    box.innerHTML = k.sheets(v); $('#tip').textContent = k.tip(); document.title = k.title(v);
    fitCards();
  };
  $('#pick').addEventListener('change', e => { v = e.target.value; history.replaceState(null, '', `#print-${kind}-${v}`); draw(); });
  $$('[data-opt]').forEach(o => o.addEventListener('change', () => { store.set('p-' + o.dataset.opt, o.checked); draw(); }));
  $('#go').addEventListener('click', async () => { await document.fonts?.ready; print(); });
  draw();
}
// Cards keep their real size on paper, so on a narrow screen the preview is scaled down to fit.
function fitCards() {
  const box = $('#sheets'); if (!box) return;
  box.style.zoom = 1; const s = $('.cards', box);
  if (s) box.style.zoom = Math.min(1, box.clientWidth / s.offsetWidth);
}
addEventListener('resize', fitCards);
