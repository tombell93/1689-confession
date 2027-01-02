'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('c1689-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('c1689-' + k, JSON.stringify(v)); } catch { /* storage may be off */ } }
};
const main = $('#main'), sheet = $('#sheet');
const GROUPS = [['God and his Word', 1, 5], ['Sin and the Saviour', 6, 8], ['The gift of salvation', 9, 18], ['Living before God', 19, 25], ['The church', 26, 30], ['The life to come', 31, 32]];
const CATG = [['God and his Word', 1, 9], ['God’s decrees and works', 10, 15], ['Sin and its misery', 16, 22], ['Christ the Redeemer', 23, 31], ['The gift of salvation', 32, 39], ['Death, resurrection and judgment', 40, 43], ['The Ten Commandments', 44, 86], ['Our need, and the way of escape', 87, 92], ['The means of grace', 93, 104], ['Prayer', 105, 114]];
const BOOKS = 'GEN Genesis|EXO Exodus|LEV Leviticus|NUM Numbers|DEU Deuteronomy|JOS Joshua|JDG Judges|RUT Ruth|1SA 1 Samuel|2SA 2 Samuel|1KI 1 Kings|2KI 2 Kings|1CH 1 Chronicles|2CH 2 Chronicles|EZR Ezra|NEH Nehemiah|EST Esther|JOB Job|PSA Psalms|PRO Proverbs|ECC Ecclesiastes|SNG Song of Solomon|ISA Isaiah|JER Jeremiah|LAM Lamentations|EZK Ezekiel|DAN Daniel|HOS Hosea|JOL Joel|AMO Amos|OBA Obadiah|JON Jonah|MIC Micah|NAM Nahum|HAB Habakkuk|ZEP Zephaniah|HAG Haggai|ZEC Zechariah|MAL Malachi|MAT Matthew|MRK Mark|LUK Luke|JHN John|ACT Acts|ROM Romans|1CO 1 Corinthians|2CO 2 Corinthians|GAL Galatians|EPH Ephesians|PHP Philippians|COL Colossians|1TH 1 Thessalonians|2TH 2 Thessalonians|1TI 1 Timothy|2TI 2 Timothy|TIT Titus|PHM Philemon|HEB Hebrews|JAS James|1PE 1 Peter|2PE 2 Peter|1JN 1 John|2JN 2 John|3JN 3 John|JUD Jude|REV Revelation'.split('|').map(s => [s.slice(0, 3), s.slice(4)]);
const bname = Object.fromEntries(BOOKS);
// Chapters on which Christians commonly differ: what is at issue, said briefly and without taking the matter further.
const DIFFER = {
  3: 'how God’s choice of his people relates to human response', 4: 'how to understand the six days of creation', 7: 'how the covenants of the Bible fit together',
  8: 'for whom, and in what sense, Christ died (paragraphs 5 and 8)', 9: 'how far the fall has bound the human will', 10: 'how God’s call and our response belong together',
  17: 'whether a true believer can finally fall away', 18: 'how believers come to assurance of salvation', 19: 'how the law given to Israel applies to Christians today',
  20: 'how the covenant of works, and the reach of the gospel promise, are to be understood', 22: 'how the Lord’s Day is to be kept, and what may be included in public worship', 23: 'whether Christians should swear oaths at all',
  24: 'whether Christians may bear arms or go to war', 26: 'how churches should be governed, and whether the Pope is the antichrist of whom Paul wrote (paragraph 4)',
  28: 'who may administer baptism and the Lord’s Supper', 29: 'who should be baptized, and how', 30: 'how Christ is present in the Lord’s Supper, and who may come to it'
};
let conf, cat, verses, fam, corr, guides, byQ, qFor = {}, index = {}, last = null;
const P = {}; // proof sets, by key: {phrase, refs}
const plain = p => p.map(s => s[0]).join('');

async function load() {
  const j = n => fetch('data/' + n).then(r => { if (!r.ok) throw Error(n); return r.json(); });
  let vs;
  [conf, cat, vs, fam, corr, guides] = await Promise.all(['confession.json', 'catechism.json', 'verses.json', 'families.json', 'corrections.json', 'guides.json'].map(j));
  verses = new Map(vs.map(v => [v[0], v]));
  byQ = Object.fromEntries(cat.map(c => [c.n, c]));
  const add = (r, where) => { const e = (index[r[1]] ??= {})[r[0]] ??= { r, at: [] }; if (!e.at.includes(where)) e.at.push(where); };
  for (const c of conf) c.paras.forEach((p, i) => p.forEach(([t, refs], k) => {
    if (refs.length) { P[`${c.n}.${i + 1}.${k}`] = { phrase: t.trim(), refs }; refs.forEach(r => add(r, `${c.n}.${i + 1}`)); }
  }));
  for (const q of cat) { q.c.forEach(x => (qFor[x] ??= []).push(q)); q.r.forEach((r, i) => { P[`Q${q.n}.${i}`] = { phrase: '', refs: [r] }; add(r, 'Q' + q.n); }); }
}

/* ---- Scripture panel ---- */
const verseHTML = ([label, b, c, vs]) => {
  const rows = vs.map(v => verses.get(`${b} ${c}:${v}`)), notes = rows.filter(v => v?.[2]).map(v => `<p class="note">${esc(v[2])}</p>`).join('');
  const body = rows.map((v, i) => v?.[1] ? `${vs.length > 1 ? `<sup>${vs[i]}</sup>` : ''}${esc(v[1])}` : '').join(' ');
  return `<div class="v"><h3>${esc(label)}</h3>${body.trim() ? `<p class="${vs.length > 8 ? 'long' : ''}">${body}</p>` : ''}${notes}<button class="lnk" data-ctx="${b} ${c} ${vs.join(',')}">Read the chapter</button></div>`;
};
const boxes = () => { const p = $('.read>.panel'); return innerWidth > 980 && p ? p : sheet; };
function paint(html, box = boxes()) {
  box.innerHTML = (box === sheet ? '<button class="x" data-close aria-label="Close Scripture">×</button>' : '') + html; box.scrollTop = 0;
  if (box === sheet) { sheet.className = 'panel'; sheet.hidden = false; document.body.classList.add('open'); }
}
const proofHTML = k => `<h2>Scripture</h2>${P[k].phrase ? `<q>${esc(P[k].phrase.replace(/[,;:]$/, ''))}</q>` : ''}${P[k].refs.map(verseHTML).join('')}`;
function showProof(k, box) {
  last = k; $$('.on').forEach(e => e.classList.remove('on')); $$(`[data-k="${k}"]`).forEach(e => e.classList.add('on'));
  paint(proofHTML(k), box);
}
function closeSheet() { sheet.hidden = true; document.body.classList.remove('open'); if (innerWidth <= 980) $$('.on').forEach(e => e.classList.remove('on')); }
async function showContext(s, box) {
  const [b, c, v] = s.split(' '), hit = new Set(v.split(',').map(Number));
  paint(`<button class="lnk" data-back>Back to the proof texts</button><p>Opening ${esc(bname[b])} ${c}…</p>`, box);
  try {
    const r = await fetch(`data/bible/${b}.json`); if (!r.ok) throw 0;
    const ch = (await r.json()).find(x => x[0] === +c);
    paint(`<button class="lnk" data-back>Back to the proof texts</button><div class="ctx"><h2>${esc(b === 'PSA' ? 'Psalm' : bname[b])} ${c}</h2><p>${ch[1].map(([n, t]) => { const h = `<sup>${n}</sup>${esc(t)}`; return hit.has(n) ? `<mark>${h}</mark>` : h; }).join(' ')}</p></div>`, box);
    const m = $('mark', box); if (m) box.scrollTop = m.offsetTop - box.clientHeight / 4;
  } catch { paint(`<button class="lnk" data-back>Back to the proof texts</button><p>This chapter could not be opened. Please check your connection and try again.</p>`, box); }
}

/* ---- Shared pieces ---- */
const paraHTML = (c, i, extra = true) => {
  const id = `${c.n}.${i + 1}`, qs = qFor[id] ?? []; let l = 0;
  const t = c.paras[i].map(([s, refs], k) => refs.length
    ? `<span class="ph" role="button" tabindex="0" data-k="${id}.${k}"><sup aria-hidden="true">${String.fromCharCode(97 + l++)}</sup>${esc(s.trimEnd())}</span>${/\s$/.test(s) ? ' ' : ''}` : esc(s)).join('');
  return `<article class="para" id="c${c.n}p${i + 1}"><a class="n" href="#c${c.n}p${i + 1}" aria-label="Chapter ${c.n}, paragraph ${i + 1}">${i + 1}</a><div><p class="t">${t}</p>${extra ? `<div class="tools">${qs.length ? `<button data-cat="${id}" aria-expanded="false" aria-controls="qs${id}">Catechism (${qs.length})</button>` : ''}<button data-copy="${id}">Copy<span class="vh"> paragraph ${i + 1}</span></button></div>${qs.length ? `<div class="qs" id="qs${id}" hidden>${qs.map(q => `<div><h4>${esc(q.q)}</h4><p>${esc(q.a)} <a href="#q${q.n}">Question ${q.n}</a></p></div>`).join('')}</div>` : ''}` : ''}</div></article>`;
};
const contents = (at = 'c') => { const d = new Set(store.get('read', [])); return `<div class="groups">${GROUPS.map(([g, a, b]) => `<section><h3>${g}</h3><ol>${conf.slice(a - 1, b).map(c => `<li><a href="#${at}${c.n}"><b>${c.n}</b><span>${esc(c.title)}</span>${at === 'c' && d.has(c.n) ? '<span class="tick">Read</span>' : ''}</a></li>`).join('')}</ol></section>`).join('')}</div>`; };
// A quiet link that opens the browser's own list, to jump to another chapter or section.
const jump = (text, label, list, at) => `<label class="jump"><span aria-hidden="true">${text}</span><select id="jump" aria-label="${label}">${list.map(([v, t]) => `<option value="${v}" ${v === at ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const where = x => x[0] === 'Q' ? `<a href="#q${x.slice(1)}">Catechism, question ${x.slice(1)}</a>` : (([c, p]) => `<a href="#c${c}p${p}">${esc(conf[c - 1].title)}, ${c}.${p}</a>`)(x.split('.'));

// The three ways of using a chapter guide: name, who it is for, and how to use it.
const WITH = {
  group: ['Small group', 'For a home group or Bible study', ['Ask everyone to read the chapter beforehand, or read it aloud together.', 'Have someone read the passage aloud from the Bible. Leave a moment of quiet.', 'Take the questions slowly. One good conversation is better than finishing all three.', 'Pray for one another before you go.']],
  one: ['One to one', 'For two people meeting to grow together', ['Each read the chapter before you meet.', 'Read the passage aloud, taking turns.', 'Answer the questions yourself too. Listen more than you teach.', 'Pray for each other, and ask about it when you next meet.']],
  family: ['Family', 'For family worship at home', ['Keep it short and unhurried.', 'Read the passage aloud. Let a child read if they would like to.', 'Ask one question or all three. Small children can answer in their own way.', 'Pray together, and sing if you can.']]
};

/* ---- Views ---- */
let hidden = false; // whether the catechism answers are hidden, kept from one section to the next
const V = {
  home() {
    const at = store.get('at', 0), c = conf[13], cc = conf[at - 1];
    main.innerHTML = `<section class="band hero"><div class="in"><div><h1 tabindex="-1">The faith confessed by Baptists in 1689, opened up for today</h1>
      <p>Read all 32 chapters of the Second London Baptist Confession. Every proof text opens beside the words it supports, and the Baptist Catechism is there to help you take it to heart.</p>
      <div class="row">${cc ? `<a class="btn main" href="#c${at}">Continue with chapter ${at}</a><a class="btn" href="#chapters">All chapters</a>` : `<a class="btn main" href="#c1">Begin with chapter 1</a><a class="btn" href="#c11">Try chapter 11, Justification</a>`}</div></div>
      <div>${meetingWindow(conf.map(c => c.title), new Set(store.get('read', [])))}<p class="cap" id="cap" aria-live="off">32 panes, 32 chapters. Choose one to look through.</p></div></div></section>
      <section class="band notice" aria-labelledby="nh"><div class="in"><div><h2 id="nh">Scripture is the authority. The Confession is not.</h2>
      <p>This Confession is a human document. It has no authority of its own, and it deserves our agreement only so far as it is supported by the teaching of Holy Scripture. Please read it with your Bible open, and test everything by God’s Word.</p>
      <p>Christians differ on many of the things it teaches. Many of these are secondary matters, and they should not divide brothers and sisters in Christ. <a href="#reading">How to read the Confession</a></p></div>
      <blockquote>The supreme judge, by which all controversies of religion are to be determined … can be no other but the Holy Scripture delivered by the Spirit …<cite><a href="#c1p10">The Confession, 1.10</a></cite></blockquote></div></section>
      <section class="band try"><div class="in"><h2>Tap a phrase to see where it comes from</h2><p class="lead" style="margin:0 0 26px">Each small red letter marks a phrase with Scripture behind it. This is from chapter 14, Of Saving Faith.</p>
      <div class="read"><div>${paraHTML(c, 2, false)}<a class="btn" href="#c14">Read the whole chapter</a></div><aside class="panel" style="background:var(--card);position:static;max-height:480px" aria-label="Scripture"></aside></div></div></section>
      <section class="band green next"><div class="in"><h2>Where to go next</h2><div class="row"><a class="btn main" href="#chapters">All 32 chapters</a><a class="btn" href="#catechism">The Catechism</a><a class="btn" href="#together">Read together</a></div></div></section>`;
    const cap = $('#cap'), base = cap.textContent, on = e => { const a = e.target.closest('[data-t]'); cap.textContent = a ? `${a.dataset.t}. ${conf[a.dataset.t - 1].title}` : base; };
    $('.win').addEventListener('pointerover', on); $('.win').addEventListener('focusin', on); $('.win').addEventListener('pointerleave', () => cap.textContent = base);
    if (innerWidth > 980) showProof('14.3.' + c.paras[2].findIndex(s => s[1].length));
  },
  chapters() { main.innerHTML = `<section class="band"><div class="in"><h1 tabindex="-1">The Confession</h1><p class="lead">Thirty-two chapters, from the Scriptures to the last judgment.</p>${contents()}</div></section>`; },
  chapter(n, p) {
    const c = conf[n - 1], prev = conf[n - 2], next = conf[n], done = new Set(store.get('read', []));
    store.set('at', n);
    main.innerHTML = `<section class="band chap"><div class="in"><h1 tabindex="-1"><small>Chapter ${n} of 32</small> ${esc(c.title)}</h1><p>${esc(c.sum)}</p><p class="label">Modern summary, not part of the Confession</p></div></section>
      <div class="bar"><div class="in">${jump('All chapters', 'Go to chapter', conf.map(x => [x.n, `${x.n}. ${x.title}`]), n)}<details class="opts"><summary><b aria-hidden="true">Aa</b> Text and print</summary><div><div class="row size" role="group" aria-label="Text size"><button data-size="-1" aria-label="Smaller text"><span style="font-size:15px">A</span></button><button data-size="1" aria-label="Larger text"><span style="font-size:24px">A</span></button></div><a class="btn" href="#print-chapter-${n}">Print</a></div></details></div></div>
      <section class="band text"><div class="in read"><div><aside class="weigh" aria-label="How to read this chapter"><p>${DIFFER[n] ? `<b>Christians differ here</b> on ${DIFFER[n]}. Weigh it by Scripture, and hold your view with love.` : 'The Confession has authority only as far as Scripture supports it.'} <a href="#reading">How to read the Confession</a></p></aside>${c.paras.map((_, i) => paraHTML(c, i)).join('')}</div><aside class="panel" aria-label="Scripture"></aside></div></section>
      <section class="band after"><div class="in"><div><h2>To ponder and pray over</h2><p class="ask" style="margin-top:14px">${esc(c.ask)}</p><button class="btn ${done.has(n) ? '' : 'main'}" id="done">${done.has(n) ? 'Marked as read. Undo' : 'Mark this chapter as read'}</button><h2 style="margin-top:34px">Read it together</h2><p style="margin:10px 0 14px">A passage, three questions and a prayer for this chapter, for a small group, one to one, or a family.</p><a class="btn" href="#g${n}">Open the guide</a></div>
      ${c.words.length ? `<div><h2>Old words in this chapter</h2><dl>${c.words.map(([w, m]) => `<dt>${esc(w)}</dt><dd>${esc(m)}</dd>`).join('')}</dl></div>` : ''}</div></section>
      <nav class="band" aria-label="Chapters"><div class="in pager">${prev ? `<a href="#c${n - 1}">${n - 1}. ${esc(prev.title)}</a>` : ''}${next ? `<a href="#c${n + 1}">${n + 1}. ${esc(next.title)}</a>` : '<a href="#chapters">Back to all chapters</a>'}</div></nav>`;
    $('#jump').addEventListener('change', e => location.hash = 'c' + e.target.value);
    $('#done').addEventListener('click', e => { const s = new Set(store.get('read', [])), had = s.delete(n); if (!had) s.add(n); store.set('read', [...s]); e.target.textContent = had ? 'Mark this chapter as read' : 'Marked as read. Undo'; e.target.classList.toggle('main', had); });
    const i = Math.max(0, (p || 1) - 1), k = c.paras[i]?.findIndex(s => s[1].length);
    if (innerWidth > 980 && k >= 0) showProof(`${n}.${i + 1}.${k}`);
    return p && $(`#c${n}p${p}`);
  },
  together() {
    const wk = store.get('week', 0);
    main.innerHTML = `<section class="band"><div class="in"><h1 tabindex="-1">Read together</h1><div class="pair"><div><h2>A guide to every chapter</h2><p>For small groups, for two people meeting one to one, and for families. Each has a Bible passage, three questions and a prayer.</p><a class="btn main" href="#g1">Open the first guide</a></div><div><h2>26 weeks for families</h2><p>One simple question from the Baptist Catechism each week, with a verse to learn together at home.</p><a class="btn main" href="#families">${wk ? `Continue with week ${Math.min(wk + 1, fam.length)}` : 'Start with week 1'}</a></div></div><h2>Choose a chapter guide</h2>${contents('g')}</div></section>`;
  },
  guide(n) {
    const c = conf[n - 1], g = guides[n - 1], prev = conf[n - 2], next = conf[n];
    main.innerHTML = `<section class="band chap"><div class="in"><div><h1 tabindex="-1"><small>Guide to chapter ${n}</small> ${esc(c.title)}</h1><p>${esc(c.sum)}</p><p class="more"><a href="#c${n}">Read chapter ${n}</a> <a href="#together">All guides</a></p></div></div></section>
      <div class="bar"><div class="in"><div class="row with" role="group" aria-label="Who is this guide for?">${Object.entries(WITH).map(([k, [t]]) => `<button data-with="${k}">${t}</button>`).join('')}</div><button class="btn" id="printguide">Print this guide</button></div></div>
      <section class="band"><div class="in guide" id="guide"></div></section>
      <nav class="band" aria-label="Guides"><div class="in pager">${prev ? `<a href="#g${n - 1}">${n - 1}. ${esc(prev.title)}</a>` : ''}${next ? `<a href="#g${n + 1}">${n + 1}. ${esc(next.title)}</a>` : '<a href="#together">Back to all guides</a>'}</div></nav>`;
    const link = s => esc(s).replace(/([Pp]aragraph) (\d+)/g, (m, w, p) => `<a href="#c${n}p${p}">${w} ${p}</a>`);
    const draw = () => {
      let k = store.get('with', 'group'); if (!(k in WITH)) k = 'group';
      const fam = k === 'family', [ref, b, ch, vs] = fam ? g.f : g.p, notes = vs.concat(vs.map(v => v + 1)).filter((v, i, l) => l.indexOf(v) === i).map(v => [v, verses.get(`${b} ${ch}:${v}`)?.[2]]).filter(x => x[1]);
      const qs = fam ? g.family.map(q => ['', q]) : [['From the passage', g.look], ['From the Confession', g.think], [k === 'one' ? 'For the two of you' : 'For the group', g[k]]];
      $$('[data-with]').forEach(x => x.setAttribute('aria-pressed', x.dataset.with === k));
      $('#guide').innerHTML = `<div><p class="for">${WITH[k][1]}</p>
        <h2>Read</h2><p class="ref">${esc(ref)}</p><details class="pass"><summary>Show the passage here</summary><p data-pass>Opening the passage…</p></details>
        <h2>Talk</h2><ol class="talk">${qs.map(([l, q]) => `<li>${l ? `<small>${l}</small>` : ''}<p>${link(q)}</p></li>`).join('')}</ol>
        <h2>Pray</h2><p class="prayer">${esc(fam ? g.fpray : g.pray)}</p></div>
        <aside><h3>How to use this guide</h3><ol>${WITH[k][2].map(s => `<li>${s}</li>`).join('')}</ol>${g.care ? `<h3>If you are leading</h3><p>${esc(g.care)}</p>` : ''}
        <h3>Hold it under Scripture</h3><p>${DIFFER[n] ? `Christians differ on ${DIFFER[n]}. Let Scripture decide, and love those who see it otherwise.` : 'The Confession has authority only as far as Scripture supports it. Let the Bible have the last word.'} <a href="#reading">How to read the Confession</a></p>
        <p class="made">These questions and prayers are a modern addition, not part of the Confession. They were drafted with AI and have been reviewed by a human, but may still contain errors, mistakes or poor wording in places.</p></aside>`;
      const d = $('.pass'); d.addEventListener('toggle', async () => {
        const t = $('[data-pass]', d); if (!d.open || d.dataset.done) return;
        try {
          const r = await fetch(`data/bible/${b}.json`); if (!r.ok) throw 0;
          const text = new Map((await r.json()).find(x => x[0] === ch)[1]);
          t.innerHTML = vs.map((v, i) => `${i && v > vs[i - 1] + 1 && !notes.length ? '… ' : ''}<sup>${v}</sup>${esc(text.get(v))}`).join(' ') + notes.map(([v, x]) => `<span class="note">Verse ${v}: ${esc(x)}</span>`).join('');
          d.dataset.done = 1;
        } catch { t.textContent = 'The passage could not be opened. Please check your connection, or read it in your own Bible.'; }
      });
    };
    $('.with').addEventListener('click', e => { const x = e.target.closest('[data-with]'); if (x) { store.set('with', x.dataset.with); draw(); } });
    $('#printguide').addEventListener('click', () => print());
    draw();
  },
  catechism() {
    main.innerHTML = `<section class="band"><div class="in"><h1 tabindex="-1">The Baptist Catechism</h1><p class="lead">First published by the same London churches in the years after the Confession, and often called Keach’s Catechism. It is given here in lightly modernised English.</p><p class="lead">Like the Confession, it is a human summary, to be tested by Scripture. Christians differ on some of its answers, such as those on baptism and the Lord’s Day. <a href="#reading">How to read it</a></p>
      <div class="groups flat"><ol>${CATG.map(([g, a, b], i) => `<li><a href="#k${i + 1}"><b>${i + 1}</b><span>${g}</span><span class="range">${a} to ${b}</span></a></li>`).join('')}</ol></div>
      <div class="row" style="margin-top:28px"><a class="btn main" href="#k1">Begin with question 1</a><a class="btn" href="#print-cards">Print as cards</a></div></div></section>`;
  },
  questions(s, q) {
    const [g, a, b] = CATG[s - 1], prev = CATG[s - 2], next = CATG[s], list = cat.filter(c => c.n >= a && c.n <= b);
    main.innerHTML = `<section class="band chap"><div class="in"><h1 tabindex="-1"><small>Baptist Catechism, questions ${a} to ${b}</small> ${g}</h1><p class="label">A human summary, to be tested by Scripture. Christians differ on some of its answers. <a href="#reading">How to read it</a></p></div></section>
      <div class="bar"><div class="in">${jump('All sections', 'Go to section', CATG.map(([t, x, y], i) => [i + 1, `${t} (${x} to ${y})`]), s)}<button class="lnk" id="hide"></button></div></div>
      <section class="band text"><div class="in read"><div id="cat">${list.map(c => `<article class="qa" id="q${c.n}"><b>${c.n}</b><div><h2>${esc(c.q)}</h2><p class="a">${esc(c.a)}</p>${c.r.length ? `<div class="refs">${c.r.map((r, i) => `<button data-k="Q${c.n}.${i}">${esc(r[0])}</button>`).join('')}</div>` : ''}<div class="refs mute">Confession: ${c.c.map(x => `<a href="#c${x.replace('.', 'p')}" aria-label="Confession ${x}">${x}</a>`).join(' ')}</div></div></article>`).join('')}</div><aside class="panel" aria-label="Scripture"></aside></div></section>
      <nav class="band" aria-label="Sections"><div class="in pager">${prev ? `<a href="#k${s - 1}">${prev[0]}</a>` : ''}${next ? `<a href="#k${s + 1}">${next[0]}</a>` : '<a href="#catechism">Back to all sections</a>'}</div></nav>`;
    $('#jump').addEventListener('change', e => location.hash = 'k' + e.target.value);
    const draw = () => {
      $('#cat').classList.toggle('hide', hidden); $('#hide').textContent = hidden ? 'Show the answers' : 'Hide answers to test yourself';
      $$('.a.show').forEach(x => x.classList.remove('show'));
      $$('#cat .a').forEach(x => { if (hidden) { x.tabIndex = 0; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Show the answer'); } else ['tabindex', 'role', 'aria-label'].forEach(k => x.removeAttribute(k)); });
    };
    $('#hide').addEventListener('click', () => { hidden = !hidden; draw(); }); draw();
    const first = byQ[q]?.r.length ? byQ[q] : list.find(c => c.r.length);
    if (innerWidth > 980 && first) showProof(`Q${first.n}.0`);
    return q && $('#q' + q);
  },
  families() {
    let i = Math.min(store.get('week', 0), fam.length - 1), open = false;
    main.innerHTML = `<section class="band fam"><div class="in" id="wk"></div></section>
      <section class="band"><div class="in"><h2>A simple pattern for the week</h2><ol class="steps"><li><b>Ask</b>Read the question and let everyone try to answer.</li><li><b>Learn</b>Say the answer together, a phrase at a time.</li><li><b>Read</b>Open the Bible verse and talk about one word in it.</li><li><b>Pray</b>Thank God for what you have learned.</li></ol><p class="lead">Let the Bible have the last word. If children ask why other Christian families believe differently about something, such as baptism, it is a good moment to teach them to love all who belong to Jesus. <a href="#reading">More on this</a></p><p class="lead">When the children are ready for more, there is a <a href="#together">family guide to each chapter of the Confession</a>.</p></div></section>
      <section class="band try"><div class="in"><h2>All 26 weeks</h2><p>Every question and answer here is taken from the Baptist Catechism, word for word as it appears on this site.</p><ol class="weeks" id="weeks"></ol></div></section>`;
    const draw = focus => {
      const [g, n, ref, key] = fam[i], q = byQ[n], known = new Set(store.get('known', []));
      $('#wk').innerHTML = `<div class="famc"><div><p class="wk">Week ${i + 1} of ${fam.length}: ${esc(g)}</p><h1 tabindex="-1">${esc(q.q)}</h1><div style="margin-top:22px">${open ? `<p class="a">${esc(q.a)}</p>` : '<button class="btn main" data-open>Show the answer</button>'}</div></div>
        <blockquote>${esc(verses.get(key)[1])}<cite>${esc(ref)}</cite></blockquote></div>
        <div class="row" style="margin-top:32px">${i ? '<button class="btn" data-go="-1">Previous</button>' : ''}${i < fam.length - 1 ? '<button class="btn" data-go="1">Next week</button>' : ''}<a class="btn" href="#print-family-${i + 1}">Print this week</a><button class="btn" data-know>${known.has(n) ? 'We know this one. Undo' : 'We know this one'}</button><a href="#c${q.c[0].replace('.', 'p')}">See it in the Confession</a></div>`;
      $('#weeks').innerHTML = fam.map(([, m], x) => `<li><button data-week="${x}" ${x === i ? 'aria-current="true"' : ''}><b>${x + 1}</b><span>${esc(byQ[m].q)}</span>${known.has(m) ? '<span class="tick">Known</span>' : ''}</button></li>`).join('');
      if (focus) $('#wk h1').focus({ preventScroll: true });
    };
    const go = x => { i = x; open = false; store.set('week', i); draw(true); };
    main.firstElementChild.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('open' in b.dataset) { open = true; draw(true); }
      else if (b.dataset.go) go(i + +b.dataset.go);
      else { const s = new Set(store.get('known', [])), n = fam[i][1]; if (!s.delete(n)) s.add(n); store.set('known', [...s]); draw(); $('[data-know]').focus({ preventScroll: true }); }
    });
    $('#weeks').addEventListener('click', e => { const b = e.target.closest('[data-week]'); if (b) { go(+b.dataset.week); scrollTo(0, 0); } });
    draw();
  },
  scripture(b) {
    if (!b || !index[b]) {
      const grid = l => `<div class="books">${l.filter(([k]) => index[k]).map(([k, n]) => `<a href="#s-${k}">${n}<span>${Object.keys(index[k]).length}</span></a>`).join('')}</div>`;
      main.innerHTML = `<section class="band"><div class="in"><h1 tabindex="-1">Start from Scripture</h1><p class="lead">Choose a book of the Bible to see where the Confession and the Catechism rest on it. The number shows how many passages are cited.</p><h2 class="sect">Old Testament</h2>${grid(BOOKS.slice(0, 39))}<h2 class="sect">New Testament</h2>${grid(BOOKS.slice(39))}</div></section>`; return;
    }
    const l = Object.values(index[b]).sort((x, y) => x.r[2] - y.r[2] || x.r[3][0] - y.r[3][0] || x.r[3].length - y.r[3].length);
    main.innerHTML = `<section class="band"><div class="in"><p><a href="#scripture">All books</a></p><h1 tabindex="-1">${bname[b]}</h1><p class="lead">${l.length} ${l.length === 1 ? 'passage' : 'passages'} cited.</p><div style="margin-top:26px">${l.map(({ r, at }) => {
      const t = r[3].map(v => verses.get(`${b} ${r[2]}:${v}`)), txt = t.map(v => v?.[1] || '').join(' ').trim(), cut = txt.length > 420 ? txt.slice(0, txt.lastIndexOf(' ', 400)) + '…' : txt;
      return `<div class="cit"><div><h3>${esc(r[0])}</h3><p>${esc(cut)}</p>${t.filter(v => v?.[2]).map(v => `<p class="note">${esc(v[2])}</p>`).join('')}<button class="lnk" data-ctx="${b} ${r[2]} ${r[3].join(',')}" data-solo>Read the chapter</button></div><ul>${at.map(x => `<li>${where(x)}</li>`).join('')}</ul></div>`; }).join('')}</div></div></section>`;
  },
  print(kind, v) { printView(kind, v); },
  search() {
    main.innerHTML = `<section class="band"><div class="in"><h1 tabindex="-1">Search</h1><p class="lead">Look for a word or phrase, or a Bible passage such as Romans 8 or John 3:16.</p><form class="find" id="find" role="search"><input type="search" id="qbox" aria-label="Search the Confession and Catechism" autocomplete="off"><button class="btn main">Search</button></form><div id="hits" aria-live="polite" style="margin-top:26px"></div></div></section>`;
    const box = $('#qbox'), go = () => { try { sessionStorage.setItem('c1689-q', box.value); } catch { /* storage may be off */ } $('#hits').innerHTML = results(box.value.trim()); };
    try { box.value = sessionStorage.getItem('c1689-q') || ''; } catch { /* storage may be off */ }
    let t; box.addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 180); });
    $('#find').addEventListener('submit', e => { e.preventDefault(); go(); }); go();
  },
  about(at) {
    main.innerHTML = `<section class="band"><div class="in prose"><h1 tabindex="-1">About this site</h1>
      <h2>The Confession</h2><p>The Second London Baptist Confession was first published in 1677, when Baptists in England still faced persecution. In 1689, once they had greater liberty, ministers and messengers from more than one hundred baptized churches in England and Wales met in London and commended it, and thirty-seven of them signed it on behalf of the assembly. That is why it is usually called the 1689.</p>
      <p>The Confession’s own first chapter says that Scripture is the only sufficient, certain and infallible rule of saving knowledge, faith and obedience. The proof texts matter for that reason, and they are why this site puts Scripture beside every chapter.</p>
      <h2 id="reading" tabindex="-1">How to read the Confession</h2><p><strong>Under Scripture.</strong> The Confession is not authoritative in itself. It carries weight only by virtue of, and to the extent of, its support from the teaching of Holy Scripture. The Bereans examined the Scriptures every day to see whether even the apostle Paul’s teaching was true (Acts 17:11). The same should be done with every line here, and with the notes on this site.</p>
      <p><strong>With other Christians.</strong> Believers who love the Lord and honour his Word differ on many aspects of what the Confession teaches. Some of its teaching is at the heart of the Christian faith, such as the Trinity, the person of Christ and salvation by grace. Much of the rest concerns secondary matters. These are worth studying carefully, but they should not be a cause of disunity among brothers and sisters.</p>
      <p>Where a chapter deals with a matter on which Christians commonly differ, a short note at the top says so. The notes are examples, not a complete list.</p>
      <p>The Confession itself says that the communion of saints is to be extended to “all those who in every place call upon the name of the Lord Jesus” (<a href="#c27p2">27.2</a>). Paul urges us to walk “with all humility and gentleness, with patience, bearing with one another in love, and with diligence to preserve the unity of the Spirit through the bond of peace” (Ephesians 4:2–3).</p>
      <h2>How the text was prepared</h2><p>The words are those of the original, with old spellings and capitals brought up to date. Nothing has been paraphrased. Two freely licensed transcriptions were compared word by word, and where they differed the site normally follows the one that keeps the original wording. The small red letters stand where the original margin notes stand, moved by a few words at most so that each marks a natural phrase.</p>
      <p>The chapter summaries, the questions to ponder, the notes on where Christians differ and the notes on old words are modern additions, labelled as such. They have not yet been reviewed by a pastor or elder.</p>
      <p>The <a href="#together">guides for reading together</a> are also a modern addition. They were drafted with AI and have been reviewed by a human, but may still contain errors, mistakes or poor wording in places.</p>
      <h2>What is included, and what is left out</h2><p>The site includes only the Confession, the Baptist Catechism and the Bible. The Catechism came from the same churches and teaches believer’s baptism. Each of its questions was compared with the Confession.</p>
      <p>Question 103 is left out. It says that only the baptized may come to the Lord’s Supper. The Confession’s own appendix explains that its authors were not of one mind about communion with those not baptized as believers, and purposely left the matter unmentioned.</p>
      <h2>Bible text</h2><p>Bible passages are from the Berean Standard Bible, a modern English translation placed in the public domain on 30 April 2023. The Confession was written with older English translations in view, so now and then its wording is closer to theirs. Two places where this matters, 1 John 5:7 and Acts 8:37, have a note.</p>
      <h2>Corrected references</h2><p>The transcriptions contain some Bible references that are clearly slips, such as a verse that does not exist. These have been corrected as follows.</p>
      <div class="scroll"><table><thead><tr><th>Place</th><th>As transcribed</th><th>As given here</th></tr></thead><tbody>${corr.map(r => `<tr>${r.map((x, i) => `<td>${i ? esc(x) : `<a href="#${x[0] === 'Q' ? 'q' + x.slice(1) : 'c' + x.replace('.', 'p')}">${esc(x)}</a>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2>Who runs this site</h2><p>This website is developed and maintained by <a href="https://www.redeemingtechnology.com/">Redeeming Technology</a>. Please send all feedback, including corrections and suggestions, through <a href="https://www.redeemingtechnology.com/contact">their contact page</a>.</p>
      <h2>Sources</h2><ul><li><a href="https://github.com/BaptistSymbolics/1689Confession">Baptist Symbolics, 1689 Confession</a> (CC0)</li><li><a href="https://github.com/lwalen/lbcf">Lars Walen, LBCF texts</a> (CC0)</li><li><a href="https://github.com/BaptistSymbolics/BaptistShorterCatechism">Baptist Symbolics, Baptist Shorter Catechism</a> (CC0)</li><li><a href="https://berean.bible/licensing.htm">Berean Standard Bible</a> (public domain)</li></ul></div></section>`;
    return at && $('#reading');
  }
};
const deco = s => s.toLowerCase().replace(/[’‘]/g, "'");
function results(q) {
  if (q.length < 2) return '';
  const m = q.match(/^((?:[1-3]\s*)?[a-z][a-z ]*?)\.?\s*(\d+)?(?:\s*[:.]\s*(\d+))?(?:\s*[-–]\s*\d+)?$/i);
  let out = '';
  if (m) {
    const w = deco(m[1]).replace(/\s+/g, ' '), hits = BOOKS.filter(([, n]) => deco(n).startsWith(w) || (w === 'psalm' && n === 'Psalms')), b = (hits.find(([, n]) => deco(n) === w) || (m[2] && w.length > 1 && hits[0]));
    if (b && index[b[0]]) {
      let c = +m[2] || 0, v = +m[3] || 0; if (/^(OBA|PHM|2JN|3JN|JUD)$/.test(b[0]) && c && !v) { v = c; c = 1; }
      const l = Object.values(index[b[0]]).filter(({ r }) => (!c || r[2] === c) && (!v || r[3].includes(v))).sort((x, y) => x.r[2] - y.r[2] || x.r[3][0] - y.r[3][0]);
      out += `<h2>Cited passages</h2>` + (l.length ? l.slice(0, 40).map(({ r, at }) => `<div class="res"><strong>${esc(r[0])}</strong><p>${at.map(where).join('<br>')}</p></div>`).join('') + (l.length > 40 ? `<p><a href="#s-${b[0]}">See all ${l.length} in ${b[1]}</a></p>` : '') : `<p>${esc(q)} is not cited in the Confession or the Catechism.</p>`);
    }
  }
  const needle = deco(q), snip = t => { const i = deco(t).indexOf(needle), a = i > 90 ? t.indexOf(' ', i - 80) + 1 : 0, z = Math.min(t.length, i + needle.length + 150); return `${a ? '…' : ''}${esc(t.slice(a, i))}<mark>${esc(t.slice(i, i + needle.length))}</mark>${esc(t.slice(i + needle.length, z))}${z < t.length ? '…' : ''}`; };
  const a = conf.flatMap(c => c.paras.map((p, i) => [c, i, plain(p).replace(/\n/g, ' ')]).filter(x => deco(x[2]).includes(needle)));
  const heads = conf.filter(c => deco(c.title).includes(needle)), k = cat.map(c => [c, c.q + ' ' + c.a]).filter(x => deco(x[1]).includes(needle));
  if (heads.length) out += `<h2 class="sect">Chapters</h2>${heads.map(c => `<div class="res"><a href="#c${c.n}">${c.n}. ${esc(c.title)}</a></div>`).join('')}`;
  if (a.length) out += `<h2 class="sect">In the Confession (${a.length})</h2>${a.map(([c, i, t]) => `<div class="res">${where(`${c.n}.${i + 1}`)}<p>${snip(t)}</p></div>`).join('')}`;
  if (k.length) out += `<h2 class="sect">In the Catechism (${k.length})</h2>${k.map(([c, t]) => `<div class="res"><a href="#q${c.n}">Question ${c.n}</a><p>${snip(t)}</p></div>`).join('')}`;
  return out || `<p>Nothing found for “${esc(q)}”. Try a shorter word, or the older spelling.</p>`;
}

/* ---- Routing and events ---- */
let shown = '';
function route(first) {
  const h = location.hash.slice(1); let m, name = 'home', args = [];
  if (h === 'main') return;
  if ((m = h.match(/^c(\d+)(?:p(\d+))?$/)) && conf[m[1] - 1]) { name = 'chapter'; args = [+m[1], +m[2] || 0]; }
  else if ((m = h.match(/^g(\d+)$/)) && conf[m[1] - 1]) { name = 'guide'; args = [+m[1]]; }
  else if ((m = h.match(/^k(\d+)$/)) && CATG[m[1] - 1]) { name = 'questions'; args = [+m[1], 0]; }
  else if ((m = h.match(/^q(\d+)$/)) && CATG.some(g => m[1] >= g[1] && m[1] <= g[2])) { name = 'questions'; args = [CATG.findIndex(g => m[1] <= g[2]) + 1, +m[1]]; }
  else if ((m = h.match(/^s-(\w+)$/))) { name = 'scripture'; args = [m[1]]; }
  else if ((m = h.match(/^print(?:-([a-z]+))?(?:-(\w+))?$/))) { name = 'print'; args = [m[1], m[2]]; }
  else if (h === 'reading') { name = 'about'; args = [1]; }
  else if (h in V && !/^(chapter|guide|questions)$/.test(h)) name = h;
  const key = name === 'chapter' ? 'c' + args[0] : name === 'questions' ? 'k' + args[0] : name === 'scripture' || name === 'guide' ? h : name;
  closeSheet(); let el;
  if (key === shown && (name === 'chapter' || name === 'questions' || name === 'about')) el = args.at(-1) ? $('#' + h) : null;
  else { el = V[name](...args); shown = key; }
  const at = h === 'reading' ? h : { chapter: 'chapters', questions: 'catechism', guide: 'together', families: 'together' }[name] ?? name;
  $$('.top nav a').forEach(a => a.dataset.v === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#menu').open = false;
  if (name !== 'print') document.title = name === 'guide' ? `Guide to chapter ${args[0]}, ${conf[args[0] - 1].title}` : name === 'chapter' ? `${args[0]}. ${conf[args[0] - 1].title}` : name === 'home' ? 'The 1689 Confession' : name === 'questions' ? `${CATG[args[0] - 1][0]}, The Baptist Catechism` : `${$('h1', main).textContent}, The 1689 Confession`;
  if (el) { el.scrollIntoView(); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 2500); }
  else { scrollTo(0, 0); if (!first) $('h1', main)?.focus({ preventScroll: true }); }
}
const setSize = d => { const n = Math.max(17, Math.min(28, store.get('size', 20) + d)); store.set('size', n); document.documentElement.style.setProperty('--fs', n + 'px'); };
document.addEventListener('click', async e => {
  const t = e.target, el = s => t.closest(s); let x;
  $$('.menu[open],.opts[open]').forEach(d => { if (!d.contains(t)) d.open = false; });
  if (el('.menu a')) $('#menu').open = false;
  if ((x = el('#skip'))) { e.preventDefault(); main.focus(); }
  else if ((x = el('[data-k]'))) { if (!String(getSelection())) showProof(x.dataset.k); }
  else if ((x = el('[data-ctx]'))) { const solo = 'solo' in x.dataset; if (solo) { last = null; if (innerWidth > 980) return openSolo(x.dataset.ctx); } showContext(x.dataset.ctx, x.closest('.panel') || sheet); }
  else if ((x = el('[data-back]'))) { const p = x.closest('.panel'); if (last) paint(proofHTML(last), p); else closeSolo(); }
  else if (el('[data-close]')) closeSolo();
  else if ((x = el('[data-size]'))) setSize(+x.dataset.size * 2);
  else if ((x = el('.hide .a'))) x.classList.toggle('show');
  else if ((x = el('[data-cat]'))) { const d = x.closest('.para').querySelector('.qs'); d.hidden = !d.hidden; x.setAttribute('aria-expanded', !d.hidden); }
  else if ((x = el('[data-copy]'))) {
    const [c, p] = x.dataset.copy.split('.'), was = x.innerHTML;
    if (x.dataset.busy) return; x.dataset.busy = 1;
    try { await navigator.clipboard.writeText(`${plain(conf[c - 1].paras[p - 1])}\n\nThe Second London Baptist Confession (1689), ${c}.${p}`); x.textContent = 'Copied'; } catch { x.textContent = 'Could not copy'; }
    setTimeout(() => { x.innerHTML = was; delete x.dataset.busy; }, 1800);
  }
});
// On wide screens the Scripture index has no side panel, so its chapters open in the sheet as a side drawer.
function openSolo(s) { sheet.style.cssText = 'display:block;position:fixed;top:76px;right:20px;width:420px;max-height:calc(100vh - 110px);z-index:8;box-shadow:0 8px 40px #0006;background:var(--card)'; showContext(s, sheet); }
function closeSolo() { sheet.style.cssText = ''; closeSheet(); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const d = $('.menu[open],.opts[open]'); if (d) { d.open = false; $('summary', d).focus(); } else if (!sheet.hidden) closeSolo(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ph,.hide .a')) { e.preventDefault(); e.target.click(); }
});
setSize(0);
load().then(() => { route(true); addEventListener('hashchange', () => { sheet.style.cssText = ''; route(); }); })
  .catch(() => { main.innerHTML = '<p class="wait">The Confession could not be opened. Please check your connection and reload the page.</p>'; });
