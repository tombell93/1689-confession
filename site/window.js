// Draws the meeting house window: 32 panes, one for each chapter, looking out on a tree beside a stream (Psalm 1).
function meetingWindow(titles, done) {
  const X = 30, W = 400, R = 200, CX = 230, CY = 226, H = 6 * 78, bottom = CY + H;
  const pt = (r, a) => [(CX - r * Math.cos(a)).toFixed(1), (CY - r * Math.sin(a)).toFixed(1)];
  const panes = [];
  // fanlight: chapters 1 to 4 in the outer ring, 5 to 8 in the inner ring
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 4; i++) {
    const r1 = ring ? 0 : 108, r2 = ring ? 108 : R, a = i * Math.PI / 4, b = a + Math.PI / 4, m = a + Math.PI / 8;
    const d = `M${pt(r1, a)}L${pt(r2, a)}A${r2} ${r2} 0 0 1 ${pt(r2, b)}L${pt(r1, b)}${r1 ? `A${r1} ${r1} 0 0 0 ${pt(r1, a)}` : ''}Z`;
    const [tx, ty] = pt(ring ? 74 : 156, m);
    panes.push([d, tx, +ty + 6]);
  }
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
    const x = X + c * 100, y = CY + r * 78;
    panes.push([`M${x} ${y}h100v78h-100Z`, x + 18, y + 25]);
  }
  const arch = `M${X} ${bottom}V${CY}A${R} ${R} 0 0 1 ${X + W} ${CY}V${bottom}Z`;
  const leaf = [[318, 372, 64], [264, 408, 46], [374, 404, 52], [296, 326, 46], [350, 330, 48], [322, 420, 52]];
  const land = `
  <rect x="${X}" y="20" width="${W}" height="${H + 210}" fill="url(#sky)"/>
  <circle cx="128" cy="398" r="120" fill="url(#sun)"/><circle cx="128" cy="398" r="27" fill="#fffbe6"/>
  <g fill="#fff" fill-opacity=".75"><path d="M70 196q20-26 48-12 22-24 48 0 30-4 34 20H52q0-10 18-8Z"/><path d="M286 132q16-18 36-8 18-18 38 2 22-2 26 14H272q0-8 14-8Z"/></g>
  <path d="M30 452q60-50 122-26 60-46 128-8 70-34 150 10v120H30Z" fill="#a9cfc0"/>
  <path d="M30 492q90-46 178-10 110-44 222-4v120H30Z" fill="#74b295"/>
  <path d="M30 540q120-46 232-12 90-18 168-2v200H30Z" fill="#4c9672"/>
  <path d="M214 527c-34 16-20 30 10 42s22 34-26 54-70 38-54 72h176c8-36-14-54 8-76s8-46-34-58-48-20-52-35Z" fill="#8fc9dd"/>
  <path d="M212 531c-26 14-12 28 14 38s26 36-18 58-58 36-48 68h40c-8-30 10-46 44-68s26-46-6-58-30-24-26-38Z" fill="#d9f1f6"/>
  <path d="M30 604q70-24 126 4-14 40-26 90H30Z" fill="#33794f"/><path d="M430 566q-74 6-112 58-14 30 4 72h108Z" fill="#33794f"/>
  <path d="M306 640c10-60 8-120-4-190l-26-34 6-5 28 26-2-60h12l4 66 34-40 7 5-32 52c-6 70-4 122 14 180q-20 9-41 0Z" fill="#5a4232"/>
  <path d="M322 640c6-70 4-130 0-196l11 1c-6 70-4 137 14 195q-12 6-25 0Z" fill="#7a5c45"/>
  ${leaf.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f5c3c"/>`).join('')}
  ${leaf.map(([x, y, r]) => `<circle cx="${x - r * .17}" cy="${y - r * .17}" r="${r * .78}" fill="#2f7a4e"/>`).join('')}
  ${leaf.map(([x, y, r]) => `<circle cx="${x - r * .32}" cy="${y - r * .34}" r="${r * .42}" fill="#4d9c67"/>`).join('')}
  <g fill="#d8354c">${[[290, 352], [262, 398], [336, 318], [372, 380], [318, 398], [350, 426], [302, 428], [392, 414], [282, 312], [246, 420]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5"/>`).join('')}</g>`;
  const bars = [100, 200, 300].map(x => `M${X + x} ${CY}V${bottom}`).join('') + [0, 1, 2, 3, 4, 5].map(r => `M${X} ${CY + r * 78}H${X + W}`).join('')
    + [1, 2, 3].map(i => `M${CX} ${CY}L${pt(R, i * Math.PI / 4)}`).join('') + `M${CX - 108} ${CY}A108 108 0 0 1 ${CX + 108} ${CY}`;
  const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<svg class="win" viewBox="0 0 460 760" role="group" aria-label="A window of 32 panes, one for each chapter">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fbfdc"/><stop offset=".42" stop-color="#d6ecee"/><stop offset=".64" stop-color="#ffe3cf"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
  <clipPath id="arch"><path d="${arch}"/></clipPath></defs>
  <path d="M6 ${bottom + 2}V${CY}A224 224 0 0 1 454 ${CY}V${bottom + 2}Z" fill="#0b2620"/>
  <path d="M14 ${bottom + 2}V${CY}A216 216 0 0 1 446 ${CY}V${bottom + 2}Z" fill="#f3f6f2"/>
  <path d="M430 ${bottom}V${CY}A200 200 0 0 0 230 26V14A216 216 0 0 1 446 ${CY}V${bottom}Z" fill="#cddbd3"/>
  <g clip-path="url(#arch)">${land}</g>
  <path d="${bars}" fill="none" stroke="#9db4a9" stroke-width="8" transform="translate(1.5 1.5)" clip-path="url(#arch)"/>
  <path d="${bars}" fill="none" stroke="#fdfefc" stroke-width="6" clip-path="url(#arch)"/>
  ${panes.map(([d, x, y], i) => `<a href="#c${i + 1}" class="${done.has(i + 1) ? 'done' : ''}" aria-label="Chapter ${i + 1}: ${esc(titles[i])}${done.has(i + 1) ? ' (read)' : ''}" data-t="${i + 1}"><path class="p" d="${d}"/><text x="${x}" y="${y}" fill="${i > 22 || [18, 19, 14, 15].includes(i) ? '#fff' : '#123a30'}">${i + 1}</text></a>`).join('')}
  <path d="M0 ${bottom}h460v16H0Z" fill="#f3f6f2"/><path d="M8 ${bottom + 16}h444v14H8Z" fill="#b9cbc1"/>
  <path d="M8 ${bottom + 30}h444l-10 12H18Z" fill="#0b2620"/></svg>`;
}
