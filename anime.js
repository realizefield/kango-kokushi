/* めたんの解説に合わせて動く図。
   GMB_SCENES[単元名] = {rules:[[文の目印, 場面, 場面の設定]], draw:{場面(秒, 設定)=>SVGの中身}}  */
(function () {
const INK = '#24232b', RED = '#d6273a', BLUE = '#2b6cb0', PURPLE = '#7a5bb8', ORANGE = '#e8862e', GREEN = '#2f8f5b';
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x) };
const at = (t, from, len) => ease((t - from) / len);          // from秒から len秒かけて 0→1
const mix = (a, b, k) => a + (b - a) * k;
const n = x => x.toFixed(1);
const text = (x, y, s, o = {}) => `<text x="${n(x)}" y="${n(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 20}" font-weight="900" fill="${o.c || INK}" opacity="${o.o ?? 1}">${s}</text>`;
// 白地の名札
const tag = (x, y, s, c = INK, o = 1) => { const w = [...s].reduce((a, ch) => a + (/[ -~]/.test(ch) ? 11.5 : 19), 18);
  return `<g opacity="${n(o)}"><rect x="${n(x - w / 2)}" y="${n(y - 17)}" width="${n(w)}" height="28" rx="14" fill="#fff" stroke="${c}" stroke-width="2.5"/>${text(x, y + 4, s, { s: 18, c })}</g>` };
const ball = (x, y, r, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="2"/>`;
const wave = (x, y, len, t, c, w = 6) => { let d = ''; for (let i = 0; i <= 24; i++) d += (i ? 'L' : 'M') + n(x + len * i / 24) + ' ' + n(y + 6 * Math.sin(i * .8 + t * 3));
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` };
// 二重らせん
function helix(x, y, len, amp, turns, t, a, b, oa = 1, ob = 1) {
  const N = 48, P = [], Q = []; let rung = '';
  for (let i = 0; i <= N; i++) { const p = i / N * turns * 2 * Math.PI + t * 1.4, px = x + len * i / N;
    P.push([px, y + amp * Math.sin(p)]); Q.push([px, y - amp * Math.sin(p)]);
    if (i % 3 === 1) rung += `<line x1="${n(px)}" y1="${n(P[i][1])}" x2="${n(px)}" y2="${n(Q[i][1])}" stroke="#b9a7d8" stroke-width="${amp > 20 ? 5 : 2}" opacity="${Math.min(oa, ob)}"/>` }
  const path = (A, c, o) => `<path d="M${A.map(v => n(v[0]) + ' ' + n(v[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${amp > 20 ? 9 : 4}" stroke-linecap="round" opacity="${o}"/>`;
  return rung + path(P, a, oa) + path(Q, b, ob);
}
const mitoShape = (x, y, k, glow) => `<g transform="translate(${x} ${y}) scale(${k})">${glow ? `<ellipse rx="${n(78 + 6 * glow)}" ry="${n(42 + 6 * glow)}" fill="#ffe27a" opacity=".7"/>` : ''}<ellipse rx="70" ry="34" fill="#f9c08a" stroke="${ORANGE}" stroke-width="4"/><path d="M-52 4C-46 -30 -36 -30 -32 4S-18 30 -12 -4S2 -30 8 4S22 30 28 -4S42 -26 50 2" fill="none" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/></g>`;
const riboShape = (x, y, k, glow) => `<g transform="translate(${x} ${y}) scale(${k})">${glow ? `<circle r="${n(62 + 5 * glow)}" fill="#ffe27a" opacity=".7"/>` : ''}<ellipse cy="-20" rx="50" ry="32" fill="#f4a6bd" stroke="#c2386a" stroke-width="3"/><ellipse cy="26" rx="42" ry="18" fill="#f8c9d8" stroke="#c2386a" stroke-width="3"/></g>`;

const draw = {
  // からだは細胞の集まり
  cells(t) {
    const z = at(t, 2, 1.6); let s = `<rect width="480" height="340" fill="#fff7ec"/>`;
    const k = mix(1, 5.2, z); s += `<g transform="translate(240 170) scale(${n(k)}) translate(-240 -170)">`;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = 30 + c * 70, y = 34 + r * 68, on = r === 2 && c === 3, p = 1 + .03 * Math.sin(t * 3 + r + c);
      s += `<g opacity="${on ? 1 : n(1 - z)}"><ellipse cx="${x}" cy="${y}" rx="${n(32 * p)}" ry="${n(30 * p)}" fill="${on ? '#ffe9d2' : '#fdf0e2'}" stroke="#eda66b" stroke-width="${on ? 1.6 : 2.5}"/><circle cx="${x}" cy="${y}" r="10" fill="#d9c8f2" stroke="${PURPLE}" stroke-width="1.5"/></g>` }
    s += '</g>';
    return s + tag(240, 30, z < .5 ? 'からだは、細胞の集まりです' : '1つの細胞', RED) },
  // 細胞の全体
  cell(t, o = {}) {
    const g = .5 + .5 * Math.sin(t * 4), dim = k => o.hi && o.hi !== k ? .35 : 1;
    let s = `<rect width="480" height="340" fill="#fffdf9"/><ellipse cx="240" cy="172" rx="${n(230 + 2 * Math.sin(t * 2))}" ry="${n(160 + 2 * Math.cos(t * 2))}" fill="#fff0de" stroke="#eda66b" stroke-width="5"/>`;
    s += `<g data-k="mito" opacity="${dim('mito')}">${mitoShape(300, 268, .95, o.hi === 'mito' || o.all ? g : 0)}</g>`;
    s += `<g data-k="ribo" opacity="${dim('ribo')}">${riboShape(350, 142, 1, o.hi === 'ribo' || o.all ? g : 0)}</g>`;
    s += `<g data-k="nuc" opacity="${dim('nuc')}">${o.hi === 'nuc' || o.all ? `<circle cx="130" cy="160" r="${n(88 + 5 * g)}" fill="#ffe27a" opacity=".7"/>` : ''}<circle cx="130" cy="160" r="82" fill="#ece2fb" stroke="${PURPLE}" stroke-width="5"/><path d="M211 146V174" stroke="#ece2fb" stroke-width="8"/>${helix(72, 160, 114, 14, 2.5, t, RED, BLUE)}</g>`;
    if (o.travel || o.all) { const u = o.all ? (t % 5) : t, m = at(u, .8, 2.4), y = mix(190, 146, m);
      s += wave(mix(76, 292, m), y, 112, t, GREEN) + tag(mix(132, 350, m), y + 30, 'mRNA', GREEN) }
    if (o.all) { const m = at(t % 5, 3.4, 1); for (let i = 0; i < 5; i++) s += `<g opacity="${n(m)}">${ball(mix(350, 296 + i * 26, m), mix(120, 66 + 6 * Math.sin(i * 2), m), 11, ['#ffd34d', '#8fd0a8', '#8ec5f4', '#f4a6bd', '#ffd34d'][i])}</g>` }
    if (o.lock) { const m = Math.abs(Math.sin(t * 1.6)); s += helix(150 + 34 * m, 160, 40, 9, 1, t, RED, BLUE) + `<text x="222" y="176" font-size="40" text-anchor="middle">🔒</text>` }
    s += tag(130, 100, o.role ? '核＝保管庫' : '核', PURPLE, dim('nuc')) + tag(130, 214, 'DNA', RED, o.travel ? 0 : dim('nuc')) + tag(o.role ? 358 : 360, o.all ? 214 : 84, o.role ? 'リボソーム＝工場' : 'リボソーム', '#c2386a', dim('ribo')) + tag(300, 316, o.role ? 'ミトコンドリア＝発電所' : 'ミトコンドリア', '#b85c0e', dim('mito'));
    return s + (o.cap ? tag(240, 24, o.cap, RED) : '') },
  // 転写：DNAの文字を写しとる
  transcribe(t, o = {}) {
    const coding = 'ATGGCTAAA', temp = 'TACCGATTT', rna = 'AUGGCUAAA', X = i => 72 + i * 42, open = o.stay ? 1 : at(t, .2, .8), leave = o.stay ? 0 : at(t, 5, 1);
    const col = { A: '#d6273a', T: '#e8862e', U: '#b0579f', G: '#2f8f5b', C: '#2b6cb0' };
    const base = (x, y, c, op = 1) => `<g opacity="${n(op)}"><rect x="${n(x - 16)}" y="${n(y - 17)}" width="32" height="34" rx="8" fill="#fff" stroke="${col[c]}" stroke-width="3"/>${text(x, y + 7, c, { c: col[c] })}</g>`;
    const y1 = mix(172, 82, open), y2 = 252; let s = `<rect width="480" height="340" rx="16" fill="#efe6fb"/>`;
    s += `<path d="M46 ${n(y1 - 22)}H434" stroke="${RED}" stroke-width="8" stroke-linecap="round"/><path d="M46 ${y2 + 22}H434" stroke="${BLUE}" stroke-width="8" stroke-linecap="round"/>`;
    [...coding].forEach((c, i) => { s += base(X(i), mix(214, y1, open), c) + base(X(i), y2, temp[i]) });
    [...rna].forEach((c, i) => { const k = o.stay ? 1 : at(t, 1 + i * .38, .5); if (k > 0) s += base(X(i), mix(120, 206, k) - 60 * leave, c, k) });
    const m = o.stay ? 1 : clamp((t - 1.2) / 3.4); s += `<path d="M46 ${n(180 - 60 * leave)}H${n(46 + 388 * m)}" stroke="${GREEN}" stroke-width="8" stroke-linecap="round" opacity="${m > 0 ? 1 : 0}"/>`;
    s += tag(240, 26, o.stay ? '写しとること＝転写' : leave > .5 ? 'できた写しが、核のそとへ出ます' : 'DNAを開いて、写しとります', o.stay ? RED : PURPLE);
    if (m > .15) s += tag(82, mix(154, 172, leave), 'mRNA', GREEN);
    return s + tag(240, 314, 'もとのDNA', BLUE) },
  // 翻訳：アミノ酸をつなぐ
  translate(t, o = {}) {
    const cod = ['AUG', 'GCU', 'AAA', 'GGU'], anti = ['UAC', 'CGA', 'UUU', 'CCA'], col = ['#ffd34d', '#8fd0a8', '#8ec5f4', '#f4a6bd'], X = k => 78 + k * 108;
    const u = o.done ? 99 : t, step = 1.3, st = k => .8 + k * step, pos = [0, 1, 2, 3].reduce((a, k) => a + (k ? at(u, st(k) - .5, .5) : 0), 0), fin = at(u, st(4) + .2, 1.2);
    let s = `<rect width="480" height="340" rx="16" fill="#fff0de"/>`; const rx = X(pos);
    s += `<g opacity="${n(1 - .6 * fin)}"><ellipse cx="${n(rx)}" cy="188" rx="82" ry="66" fill="#f8c9d8" stroke="#c2386a" stroke-width="4"/><ellipse cx="${n(rx)}" cy="282" rx="72" ry="26" fill="#f4a6bd" stroke="#c2386a" stroke-width="4"/></g>`;
    s += `<path d="M20 272H460" stroke="${GREEN}" stroke-width="8" stroke-linecap="round"/>`;
    cod.forEach((c, k) => { s += `<rect x="${X(k) - 40}" y="238" width="80" height="30" rx="8" fill="#fff" stroke="${GREEN}" stroke-width="3"/>` + text(X(k), 260, c, { c: GREEN }) });
    let cur = -1;
    anti.forEach((c, k) => { const a = at(u, st(k), .8), out = k < 3 ? at(u, st(k + 1) + .3, .8) : at(u, st(4), .8); if (a > 0) { if (a > .9) cur = k;
        const x = mix(X(k) + 130, X(k), a) - 90 * out, y = mix(60, 190, a) - 110 * out, op = Math.min(1, a * 2) * (1 - out);
        s += `<g opacity="${n(op)}"><path d="M${n(x)} ${n(y - 32)}V${n(y + 12)}M${n(x - 24)} ${n(y - 8)}H${n(x + 24)}" stroke="${BLUE}" stroke-width="10" stroke-linecap="round"/><rect x="${n(x - 34)}" y="${n(y + 12)}" width="68" height="28" rx="8" fill="#dcebfb" stroke="${BLUE}" stroke-width="3"/>${text(x, y + 33, c, { c: BLUE, s: 18 })}</g>`;
        if (a <= .9) s += ball(x, y - 44, 15, col[k]) } });
    if (cur >= 0) { let line = '', b = ''; for (let j = 0; j <= cur; j++) { const x = mix(X(pos) - (cur - j) * 40, 150 + j * 60, fin), y = mix(146 - (cur - j) * 16, 104 + 16 * Math.sin(j * 2 + t * 2), fin); line += (j ? 'L' : 'M') + n(x) + ' ' + n(y); b += ball(x, y, mix(15, 22, fin), col[j]) }
      s += `<path d="${line}" fill="none" stroke="${INK}" stroke-width="5"/>` + b }
    if (fin > .5) s += tag(240, 152, 'タンパク質', RED, fin); else { s += tag(410, 60, 'アミノ酸', '#8a6a00', 1 - fin) + tag(66, 60, 'tRNA', BLUE, 1 - fin) }
    return s + tag(240, 26, o.done ? 'タンパク質に訳すこと＝翻訳' : 'tRNAが、アミノ酸を運びます', o.done ? RED : PURPLE) + tag(66, 314, 'mRNA', GREEN) },
  // 発電所ミトコンドリア
  mito(t) {
    let s = `<rect width="480" height="340" rx="16" fill="#fff0de"/>` + mitoShape(240, 170, 1.7, .5 + .5 * Math.sin(t * 4));
    for (let i = 0; i < 4; i++) { const p = (t * .4 + i / 4) % 1, a = p < .5 ? p * 2 : 0, b = p >= .5 ? p * 2 - 1 : 0;
      if (p < .5) s += `<g opacity="${n(1 - a * .6)}">${ball(mix(30, 150, a), 130 + i * 26, 17, '#cfe6fb')}${text(mix(30, 150, a), 136 + i * 26, 'O₂', { s: 15, c: BLUE })}</g>`;
      else s += `<g transform="translate(${n(mix(330, 446, b))} ${n(110 + i * 38)})" opacity="${n(1 - b * .4)}"><path d="M4 -24L-14 4H-2L-6 24L14 -6H2Z" fill="#ffd34d" stroke="${ORANGE}" stroke-width="2.5"/></g>` }
    return s + tag(240, 28, 'ミトコンドリア＝細胞の発電所', '#b85c0e') + tag(66, 268, '酸素', BLUE) + tag(410, 262, 'ATP', '#b85c0e') + text(240, 316, '酸素を使って、エネルギーを作ります', { s: 18 }) },
  // 二重らせん／コピー
  helix(t) { return `<rect width="480" height="340" rx="16" fill="#efe6fb"/>` + helix(40, 175, 400, 62, 2, t, RED, BLUE) + tag(240, 28, '二重らせん構造', RED) + tag(240, 306, '2本の鎖が、ねじれています', PURPLE) },
  copy(t) {
    const k = at(t, 1, 2), y = 80 * k; let s = `<rect width="480" height="340" rx="16" fill="#efe6fb"/>`;
    s += k < .02 ? helix(50, 175, 380, 40, 2, t, RED, BLUE) : helix(50, 175 - y, 380, mix(40, 34, k), 2, t, RED, '#f3b04a', 1, n(k)) + helix(50, 175 + y, 380, mix(40, 34, k), 2, t, '#f3b04a', BLUE, n(k), 1);
    const f = at(t, 5, .8); if (f > 0) s += `<text x="350" y="${n(mix(20, 108, f))}" font-size="40" text-anchor="middle">🔧</text>` + tag(350, 178, '傷は直します', GREEN, f);
    return s + tag(240, 26, k < .5 ? '分かれる前に…' : '同じDNAが2組できます', RED) + (k > .9 ? tag(120, 178, '黄色が新しい鎖', '#8a5a00') : '') },
};
const TIP = { nuc: '核：設計図のDNAをしまう保管庫です。', ribo: 'リボソーム：アミノ酸をつないで、タンパク質を作る工場です。', mito: 'ミトコンドリア：酸素を使って、エネルギー（ATP）を作る発電所です。' };
window.GMB_SCENES = { '細胞のつくりとDNA': { draw, tip: TIP, hint: { cell: '👆 絵の中の核・リボソーム・ミトコンドリアを押すと、はたらきがわかります。' }, rules: [
  [/今回のテーマ/, 'cell', {}], [/小さな部屋/, 'cells'], [/中心には/, 'cell', { hi: 'nuc' }], [/持ち出しません/, 'cell', { hi: 'nuc', lock: 1, cap: 'DNAは、核の中で大切に守ります' }],
  [/情報を写しとり/, 'transcribe', {}], [/写しとりを|転写は/, 'transcribe', { stay: 1 }], [/写しを受けとる/, 'cell', { hi: 'ribo', travel: 1 }],
  [/材料のアミノ酸/, 'translate', {}], [/これを翻訳/, 'translate', { done: 1 }], [/電気が必要/, 'cell', { hi: 'mito' }], [/その発電所/, 'mito'],
  [/二重らせん/, 'helix'], [/コピーされ/, 'copy'], [/保管庫/, 'cell', { role: 1 }], [/水戸/, 'mito'], [/リボソームはアミノ酸/, 'translate', {}], [/./, 'cell', { all: 1 }]] } };


/* ===== 共通の部品 ===== */
const bg = (c = '#fffdf9') => `<rect width="480" height="340" rx="16" fill="${c}"/>`;
const path = (d, c, w = 4, f = 'none', o = 1) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(o)}"/>`;
// 折れ線の上の位置（u: 0〜1）
function along(P, u) { let L = [], sum = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); sum += d }
  let x = clamp(u) * sum; for (let i = 0; i < L.length; i++) { if (x <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, x / L[i]) : 0; return [mix(P[i][0], P[i + 1][0], k), mix(P[i][1], P[i + 1][1], k)] } x -= L[i] } }
const poly = P => 'M' + P.map(v => v[0] + ' ' + v[1]).join('L');
const arrow = (x1, y1, x2, y2, c, w = 6, o = 1) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 13, q = b => n(x2 - h * Math.cos(a + b)) + ' ' + n(y2 - h * Math.sin(a + b)); return path(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${q(.55)}L${n(x2)} ${n(y2)}L${q(-.55)}`, c, w, 'none', o) };
const glowC = (x, y, r, o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#ffd34d" opacity="${n(o)}"/>`;
// 順番に光る箱（リレー）
const relay = (items, t, step, y0 = 62, gap = 54) => items.map((it, i) => { const k = at(t, .3 + i * step, .5), y = y0 + i * gap;
  return `<g opacity="${n(.18 + .82 * k)}"><rect x="90" y="${y - 21}" width="300" height="42" rx="21" fill="${it[1]}" stroke="${INK}" stroke-width="${k > .9 && t < .3 + (i + 1) * step + .3 ? 5 : 2}"/>${text(240, y + 7, it[0], { s: 19 })}</g>` + (i ? arrow(240, y - gap + 23, 240, y - 24, RED, 4, k) : '') }).join('');

/* ===== 心臓 ===== */
const HB = '#8fb7ea', HR = '#f28d8d';
function heartBody(t, o = {}) {
  const a = o.a || 0, v = o.v || 0, dim = k => o.hi && !o.hi.includes(k) ? .3 : 1, e = (x, y, rx, ry, f, k, s) => `<g data-k="${k}" opacity="${dim(k)}"><ellipse cx="${x}" cy="${y}" rx="${n(rx * s)}" ry="${n(ry * s)}" fill="${f}" stroke="${INK}" stroke-width="2"/></g>`;
  const sc = (x, y, k, inner, key) => `<g data-k="${key}" opacity="${dim(key)}"><g transform="translate(${x} ${y}) scale(${n(k)}) translate(${-x} ${-y})">${inner}</g></g>`;
  return path('M240 72C200 22 88 40 88 140C88 224 180 292 262 326C352 284 402 212 394 130C386 40 290 22 240 72Z', '#a8343f', 5, '#d9727a')
    + e(165, 112, 56, 42, HB, 'ra', 1 - .16 * a) + e(316, 110, 54, 40, HR, 'la', 1 - .16 * a)
    + sc(180, 210, 1 - .16 * v, path('M112 170H224L238 280C180 258 122 222 112 170Z', INK, 2, HB), 'rv') + sc(310, 210, 1 - .16 * v, path('M274 170H354C352 212 316 248 280 266Z', INK, 2, HR), 'lv')
}
const HT = { ra: '右心房：全身から帰ってきた血液を受けとります。', rv: '右心室：血液を肺へ送り出します。', la: '左心房：肺で酸素をもらった血液を受けとります。', lv: '左心室：血液を全身へ送り出します。壁がいちばん厚いです。' };
const NODE = [[122, 82], [222, 150], [244, 178], [250, 240], [262, 296]];
const heart = {
  pump(t, o = {}) { const u = t % 1.6, a = Math.sin(Math.PI * clamp(u / .4)), v = Math.sin(Math.PI * clamp((u - .45) / .55)); let s = bg() + heartBody(t, { a, v, hi: o.hi });
    if (o.wall) s += path('M368 158C372 214 330 262 274 288', RED, 14, 'none', .55 + .4 * Math.sin(t * 5)) + tag(400, 250, '壁が厚い', RED);
    if (o.same) for (const [x, c] of [[180, BLUE], [312, RED]]) s += arrow(x, 190 - 30 * v, x, 128 - 60 * v, c, 9, v) + tag(x, 306, '1回分：同じ', c);
    s += o.same ? '' : tag(150, 114, '右心房', BLUE, !o.hi || o.hi.includes('ra') ? 1 : .3) + tag(326, 112, '左心房', '#b3202f', !o.hi || o.hi.includes('la') ? 1 : .3) + tag(168, 206, '右心室', BLUE, !o.hi || o.hi.includes('rv') ? 1 : .3) + tag(318, 204, '左心室', '#b3202f', !o.hi || o.hi.includes('lv') ? 1 : .3);
    return s + tag(240, 24, o.cap || 'ドックン、ドックンと縮みます', RED) },
  flow(t, o = {}) { const B = [[170, 312], [30, 312], [30, 112], [165, 112], [175, 205], [226, 130], [226, 34], [240, 34]], C = [[254, 34], [450, 34], [450, 110], [316, 110], [312, 200], [420, 235], [420, 312], [310, 312]];
    let s = bg() + path(poly(B), '#c9dcf7', 18) + path(poly(C), '#f9d0d0', 18) + `<g transform="translate(240 172) scale(.74) translate(-240 -172)">${heartBody(t)}</g>`;
    s += path(poly(B), '#5d8fd6', 4, 'none', .6) + path(poly(C), '#d9535f', 4, 'none', .6);
    for (let i = 0; i < 7; i++) { const p = o.half === 1 ? (t * .2 + i / 7) % 1 * .999 : o.half === 2 ? 1 + (t * .2 + i / 7) % 1 * .999 : (t * .3 + i * 2 / 7) % 2, [x, y] = p < 1 ? along(B, p) : along(C, p - 1); s += ball(x, y, 10, p < 1 ? '#3f78cf' : '#e23b48') }
    return s + tag(240, 24, '肺', GREEN) + tag(240, 316, '全身', '#8a5a00') + tag(120, 80, '右心房', BLUE) + tag(150, 262, '右心室', BLUE) + tag(372, 80, '左心房', '#b3202f') + tag(340, 262, '左心室', '#b3202f') },
  elec(t, o = {}) { const T = o.names ? 99 : t % 7, st = i => .3 + i * 1, k = i => at(T, st(i), .8), nm = o.names ? ['同→洞房結節', '坊→房室結節', '昼→ヒス束', '客→右脚・左脚', 'プリン→プルキンエ'] : ['洞房結節', '房室結節', 'ヒス束', '右脚・左脚', 'プルキンエ線維'];
    const a = Math.sin(Math.PI * clamp((T - .8) / .9)), v = o.names ? 0 : Math.sin(Math.PI * clamp((T - 5) / 1)); let s = bg() + heartBody(t, { a: Math.max(0, a), v });
    const Y = '#ffc400', seg = (d, i) => { const q = k(i); return `<path d="${d}" pathLength="100" fill="none" stroke="${Y}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${n(q * 100)} 200" opacity="${q > 0 ? 1 : 0}"/>` };
    s += seg('M122 82Q170 96 222 150', 1) + seg('M222 150L244 180', 2) + seg('M244 180L238 268', 3) + seg('M244 180L272 268', 3) + seg('M238 268Q150 250 104 176', 4) + seg('M272 268Q350 246 366 176', 4);
    [[122, 82], [222, 150], [244, 180]].forEach(([x, y], i) => { const q = k(i); if (q > 0) s += glowC(x, y, 20 + 5 * Math.sin(t * 8), .6 * q) + ball(x, y, 9, '#fff') });
    [[96, 52], [150, 164], [330, 164], [352, 292], [112, 292]].forEach(([x, y], i) => { const q = k(i); if (q > .05) s += tag(x, y, (i + 1) + ' ' + nm[i], '#8a5a00', q) });
    return s + tag(286, 24, o.names ? '同室の坊やが、昼に、客へ、プリンを出す' : o.cap || '⚡ 電気が順番に伝わります', RED) },
  refract(t) { const u = t % 3.2, v = Math.sin(Math.PI * clamp(u / .6)), hit = u > 1 && u < 2.6; let s = bg() + heartBody(t, { v, a: v });
    s += `<circle cx="240" cy="180" r="172" fill="none" stroke="${GREEN}" stroke-width="7" stroke-dasharray="16 10" opacity="${u > .4 && u < 2.8 ? .9 : .1}"/>`;
    if (hit) { const k = u - 1, x = k < .6 ? mix(470, 416, k / .6) : mix(416, 474, (k - .6)), y = k < .6 ? 120 : mix(120, 60, k - .6); s += `<text x="${n(x)}" y="${n(y)}" font-size="40" text-anchor="middle">⚡</text>` }
    return s + tag(240, 24, '縮んだあとは、次の刺激を受けつけません', GREEN) + tag(240, 316, '不応期が長い', GREEN) },
};

/* ===== 呼吸 ===== */
function chest(b, o = {}) { // b: 0=はききった 1=吸いきった
  const w = 118 + 14 * b, yb = 236 + 26 * b, dome = mix(44, 14, b), X = 240; let s = '';
  s += path(`M${X - w + 34} 74Q${X - w} 110 ${n(X - w)} ${n(yb)}M${X + w - 34} 74Q${X + w} 110 ${n(X + w)} ${n(yb)}`, '#caa27a', 9);
  s += path(`M${n(X - w)} ${n(yb)}Q${X} ${n(yb - dome * 2)} ${n(X + w)} ${n(yb)}`, o.hi === 'm' ? RED : '#b35a63', o.hi === 'm' ? 13 : 9);
  for (let i = 0; i < 4; i++) { const y = 112 + i * 32, q = 16 * (1 - b); for (const d of [-1, 1]) s += path(`M${n(X + d * (w + 2))} ${n(y + q)}q${d * 14} 6 ${d * 10} 20`, o.hi === 'm' ? RED : '#caa27a', 6) }
  s += path(`M${X} 40V96M${X} 96L${X - 40} 128M${X} 96L${X + 40} 128`, '#6aa9d8', 14);
  const lung = d => { const x0 = X + d * 18, x1 = X + d * (w - 14), y1 = yb - 22 - dome * .7; return path(`M${x0} 100Q${n(mix(x0, x1, .5))} 66 ${n(x1)} 140L${n(x1)} ${n(y1)}Q${n(mix(x0, x1, .4))} ${n(y1 - 22)} ${x0} ${n(y1 - 26)}Z`, '#c2386a', 3, '#f9c3d2') };
  return s + `<g data-k="lung">${lung(-1)}${lung(1)}</g>` + path(`M${X} 96L${X - 40} 128M${X} 96L${X + 40} 128`, '#6aa9d8', 9) }
const br = (t, sp = 1.5) => .5 - .5 * Math.cos(t * sp);
const breath = {
  move(t, o = {}) { const b = br(t), inn = Math.sin(t * 1.5) > 0; let s = bg('#f4faff') + chest(b, o);
    for (let i = 0; i < 4; i++) { const p = (t * .7 + i / 4) % 1, y = inn ? mix(8, 96, p) : mix(96, 8, p); s += ball(240 + 5 * Math.sin(i * 3), y, 5, '#bfe0fb') }
    s += tag(88, 30, inn ? '吸っています' : 'はいています', inn ? BLUE : '#8a5a00');
    if (o.hi === 'm') s += tag(240, 304, inn ? '横隔膜が縮んで、下がります' : '横隔膜がゆるんで、上がります', RED) + tag(406, 92, '外肋間筋', RED); else s += tag(240, 304, o.cap || '胸が広がると、肺がふくらみます', PURPLE);
    if (inn) s += arrow(90, 170, 60, 170, GREEN, 6) + arrow(390, 170, 420, 170, GREEN, 6);
    return s },
  press(t, o = {}) { const b = br(t), P = -5 - 3 * b; let s = bg('#f4faff') + `<g transform="translate(-86 0)">${chest(b)}</g>`;
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) s += arrow(154 + d * 66, 140 + i * 30, 154 + d * (84 + 14 * b), 140 + i * 30, RED, 5);
    s += `<rect x="366" y="60" width="44" height="200" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/>`; const Y = v => 80 - v * 18;
    [0, -5, -8].forEach(v => { s += path(`M352 ${Y(v)}H366`, INK, 3) + text(344, Y(v) + 6, v, { a: 'end', s: 17 }) });
    s += path(`M368 ${Y(0)}H408`, RED, 3) + `<rect x="372" y="${n(Y(P) - 9)}" width="32" height="18" rx="9" fill="${BLUE}"/>`;
    return s + tag(388, 32, '胸腔内圧', BLUE) + tag(240, 304, o.cap || '0より上には行きません。いつも陰圧です', RED) },
  gas(t) { let s = bg('#fff5f5') + `<circle cx="240" cy="118" r="74" fill="#e3f3ff" stroke="#6aa9d8" stroke-width="5"/>` + path('M240 44V12', '#6aa9d8', 18); const V = [[20, 232], [120, 232], [180, 208], [300, 208], [360, 232], [460, 232]];
    s += path(poly(V), '#f7dada', 40); for (let i = 0; i < 9; i++) { const p = (t * .16 + i / 9) % 1, [x, y] = along(V, p), k = clamp((p - .38) / .24); s += ball(x, y, 12, k < .5 ? '#5d8fd6' : '#e23b48') }
    for (let i = 0; i < 4; i++) { const p = (t * .5 + i / 4) % 1; s += `<g opacity="${n(1 - p * .7)}">${ball(200 + i * 14, mix(112, 200, p), 6, '#e23b48')}${ball(236 + i * 14, mix(200, 112, p), 6, '#9aa3ad')}</g>` }
    return s + tag(240, 88, '肺胞', BLUE) + tag(80, 282, '肺動脈（酸素が少ない）', BLUE).replace(/<g /, '<g transform="translate(34 0)" ') + tag(366, 282, '肺静脈（多い）', RED) + tag(66, 34, '赤：酸素', RED) + tag(396, 34, '灰：二酸化炭素', '#5b6270') },
  brain(t, o = {}) { const k = at(t, 1, 3), sp = mix(1.2, 5, k), b = .5 - .5 * Math.cos(o.slow ? t * 1.5 : 1.2 * t + 1.9 * k * Math.max(0, t - 1)); let s = bg('#f4faff') + `<g transform="translate(168 44) scale(.76)">${chest(b)}</g>`;
    s += path('M60 90C50 30 180 20 186 84C190 120 160 128 140 126L142 178H112L110 128C80 130 62 116 60 90Z', PURPLE, 4, '#ece2fb') + glowC(127, 152, 22 + 5 * Math.sin(t * 6), .8) + arrow(152, 152, 232, 152, RED, 6, .5 + .5 * Math.sin(t * 6));
    const m = o.slow ? 3 : 3 + Math.round(9 * k); for (let i = 0; i < m; i++) s += ball(34 + (i % 6) * 26, 226 + Math.floor(i / 6) * 26 + 3 * Math.sin(t * 3 + i), 9, '#9aa3ad');
    return s + tag(126, 206, '延髄', RED) + tag(100, 288, '血液中のCO₂', '#5b6270') + tag(260, 24, o.slow ? '脳幹が「息をして」と命令します' : k > .5 ? '延髄が感じとって、呼吸が速くなります' : 'CO₂が増えてくると…', RED) },
};

/* ===== 飲みこみ・胃 ===== */
const BOLUS = [[70, 118], [150, 112], [206, 122], [232, 168], [244, 214], [248, 330]], WRONG = [[70, 118], [150, 112], [206, 122], [222, 168], [200, 214], [196, 330]];
const swal = {
  go(t, o = {}) { // o.from〜o.to: 見せる範囲（0〜1）
    const f = o.from ?? 0, e = o.to ?? 1, u = Math.min(1, (t % (o.dur || 5.5)) / ((o.dur || 5.5) - .9)), p = mix(f, e, u), late = !!o.wrong, thr = at(p, .4, .1) * (1 - at(p, .74, .1)), lid = late ? at(p, .8, .1) : thr;
    let s = bg('#fff7ec') + path('M112 36C88 48 80 64 78 82L46 104Q44 112 60 112L54 122L62 130L56 142Q62 170 104 176L168 182V340H290V70C278 14 160 8 112 36Z', '#e0a878', 4, '#fde2cc');
    s += `<circle cx="112" cy="62" r="6" fill="${INK}"/>` + path('M74 96L100 86H206Q214 86 214 98', '#6aa9d8', 12) + path('M66 120H190Q236 122 240 180', '#c9635f', 26, 'none', .55) + path('M198 206V340', '#6aa9d8', 24) + path('M246 200V340', '#e59a8d', 22);
    s += path(`M70 146Q130 ${n(128 - 14 * at(p, .1, .15) * (1 - at(p, .4, .1)))} 192 160`, '#c2386a', 16);
    const ly = mix(118, 88, thr); s += path(`M176 98Q200 100 ${n(mix(212, 236, thr))} ${n(ly)}`, '#8a3b52', 10);           // 軟口蓋
    s += path(`M186 200Q${n(mix(196, 206, lid))} ${n(mix(176, 192, lid))} ${n(mix(204, 222, lid))} ${n(mix(162, 204, lid))}`, o.hi === 'lid' ? RED : '#8a5a00', 11);      // 喉頭蓋
    const [x, y] = along(late ? WRONG : BOLUS, p); s += ball(x, y, 11, '#8fd0a8');
    if (!late && p > .74) s += path(`M${n(x - 20)} ${n(y - 22)}q8 8 0 14M${n(x + 20)} ${n(y - 22)}q-8 8 0 14`, RED, 5);
    const st = p < .4 ? 0 : p < .74 ? 1 : 2, nm = [['1 口腔期', '自分の意思で送ります'], ['2 咽頭期', '反射で、一気に通ります'], ['3 食道期', '波のような動きで運びます']][st];
    s += late ? tag(388, 80, 'ふたが遅れると…', RED) + (p > .74 ? tag(388, 130, '誤嚥！', RED) + text(388, 190, '😣', { s: 44 }) : '') : tag(388, 70, nm[0], RED) + nm[1].match(/.{1,8}/g).map((q, i) => text(388, 108 + i * 26, q, { s: 18 })).join('');
    if (!late && st === 1) s += tag(388, 190, '鼻への道 ✕', BLUE) + tag(388, 226, '気管への道 ✕', BLUE);
    return s + tag(128, 262, '気管', BLUE) + tag(312, 262, '食道', '#b3402f') + (o.hi === 'lid' || late ? tag(104, 214, '喉頭蓋', '#8a5a00') : '') },
  narrow(t, o = {}) { const Y = [58, 142, 236], u = (t % 6) / 6, yb = mix(30, 290, u); let s = bg('#fff7ec');
    const hw = y => 24 - Y.reduce((a, c) => Math.max(a, 13 * Math.exp(-Math.pow((y - c) / 11, 2))), 0); let l = '', r = ''; for (let y = 26; y <= 262; y += 4) { l += (l ? 'L' : 'M') + n(170 - hw(y)) + ' ' + y; r = 'L' + n(170 + hw(y)) + ' ' + y + r }
    s += path(l + r + 'Z', '#c9635f', 4, '#f9d5cd') + path('M146 262C60 250 60 336 160 332C240 330 250 280 196 262', '#c9635f', 4, '#f9d5cd') + path('M60 236Q110 214 142 238M198 238Q240 214 280 236', '#b35a63', 8);
    s += `<ellipse cx="170" cy="${n(yb)}" rx="${n(Math.min(13, hw(yb) - 1))}" ry="12" fill="#8fd0a8" stroke="${INK}" stroke-width="2"/>`;
    ['1 食道の入口', '2 気管分岐部の高さ', '3 横隔膜を通る所'].forEach((q, i) => { const on = Math.abs(yb - Y[i]) < 26; s += path(`M200 ${Y[i]}H236`, RED, on ? 6 : 3) + (on ? glowC(170, Y[i], 30, .4) : '') + tag(346, Y[i], q, RED) });
    if (o.cm) s += arrow(108, 140, 108, 34, BLUE, 4) + arrow(108, 156, 108, 254, BLUE, 4) + tag(62, 148, '約25cm', BLUE);
    if (o.layer) { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) s += `<ellipse cx="${n(270 + c * 34 + (r % 2) * 14)}" cy="${288 + r * 13}" rx="17" ry="6" fill="#fbe0d8" stroke="#c9635f" stroke-width="1.5"/>` }
    return s },
  pepsin(t, o = {}) { const u = t % 7, a = at(u, .4, 1.4), b = at(u, 2, .6), c = at(u, 3, 1.2); let s = bg('#fff0ee') + path('M30 300C10 120 120 60 240 60S470 120 450 300Z', '#c9635f', 5, '#fbdcd6');
    const x = mix(110, 214, a), sc = b > .5; s += `<g transform="translate(${n(mix(x, 300, c))} 150)">${sc ? glowC(0, 0, 44, .6) + `<circle r="34" fill="#ffd34d" stroke="${INK}" stroke-width="3"/><path d="M0 0L38 -20V20Z" fill="#fbdcd6" stroke="${INK}" stroke-width="3"/>` : `<circle r="34" fill="#d5d9e2" stroke="${INK}" stroke-width="3"/>` + text(0, 11, '😴', { s: 30 })}</g>`;
    if (b < 1) s += `<g opacity="${n(1 - b)}">${ball(mix(390, 262, a), 150, 24, '#c9f0b8')}${text(mix(390, 262, a), 156, '塩酸', { s: 16 })}</g>`;
    if (sc) for (let i = 0; i < 6; i++) { const cut = c > .8 && i < 3 ? 1 : 0; s += ball(350 + i * 22, 150 + (cut ? (i - 1) * 26 + 10 * Math.sin(t * 5 + i) : 0), 10, ['#ffd34d', '#8fd0a8', '#8ec5f4'][i % 3]) }
    return s + tag(172, 226, sc ? 'ペプシン（働きます）' : 'ペプシノゲン（眠っています）', sc ? RED : '#5b6270') + (sc ? tag(394, 210, 'タンパク質', '#8a5a00') : '') + tag(240, 28, sc ? '塩酸にふれて、目がさめました' : 'はじめは、働かない形で出ます', RED) },
  retro(t) { const g = .5 + .5 * Math.sin(t * 4); let s = bg('#fffdf9') + `<ellipse cx="240" cy="172" rx="206" ry="126" fill="#fde2cc" stroke="#e0a878" stroke-width="5"/>` + path('M80 160C90 60 390 60 400 160C392 214 320 206 240 196C160 206 88 214 80 160Z', '#6aa9d8', 5, '#e8f4fd');
    s += `<circle cx="240" cy="262" r="24" fill="#fff" stroke="#8a7a66" stroke-width="4"/>` + [[136, 236], [344, 236]].map(([x, y]) => glowC(x, y, 36 + 4 * g, .7) + `<ellipse cx="${x}" cy="${y}" rx="30" ry="19" fill="#c9635f" stroke="${INK}" stroke-width="2"/>`).join('') + glowC(240, 220, 22 + 4 * g, .5) + `<ellipse cx="240" cy="218" rx="62" ry="11" fill="#f3d08a" stroke="${INK}" stroke-width="2"/>`;
    s += `<ellipse cx="180" cy="128" rx="52" ry="28" fill="#e59a8d" stroke="${INK}" stroke-width="2"/><ellipse cx="302" cy="130" rx="46" ry="26" fill="#f4b6a8" stroke="${INK}" stroke-width="2"/>`;
    return s + tag(180, 128, '肝臓') + tag(302, 130, '胃') + tag(118, 272, '腎臓', RED) + tag(362, 272, '腎臓', RED) + tag(240, 226, '膵臓', RED) + tag(240, 26, 'おなか側', BLUE) + tag(240, 318, '背中側：腹膜の後ろ＝後腹膜臓器', RED) },
};

/* ===== 腎臓 ===== */
const TUB = [[176, 120], [230, 120], [230, 160], [276, 160], [276, 286], [312, 286], [312, 130], [372, 130], [372, 176], [420, 176], [420, 336]];
const kid = {
  pos(t) { const g = .5 + .5 * Math.sin(t * 4); let s = bg('#fff7ec'); for (let i = 0; i < 8; i++) s += `<rect x="220" y="${36 + i * 36}" width="40" height="28" rx="8" fill="#fff" stroke="#8a7a66" stroke-width="3"/>`;
    s += path('M50 70Q130 20 214 66Q210 130 130 128Q60 126 50 70Z', '#8a3b32', 4, '#c97b6d') + tag(130, 80, '肝臓', '#8a3b32');
    const K = (x, y, d) => glowC(x, y, 58 + 5 * g, .35) + path(`M${x} ${y - 50}C${x - 44 * d} ${y - 50} ${x - 44 * d} ${y + 50} ${x} ${y + 50}C${x + 26 * d} ${y + 50} ${x + 6 * d} ${y + 16} ${x + 6 * d} ${y}C${x + 6 * d} ${y - 16} ${x + 26 * d} ${y - 50} ${x} ${y - 50}Z`, INK, 3, '#c9635f');
    return s + K(150, 206, 1) + K(330, 166, -1) + path('M340 166H470M60 206H140', RED, 3) + arrow(80, 168, 80, 202, RED, 5) + tag(150, 282, '右は少し低い', RED) + tag(352, 242, '左') + tag(240, 22, '後ろの背骨の両側にあります', PURPLE) },
  neph(t, o = {}) { const m = o.m || 'all'; let s = bg('#fffdf4') + path(poly(TUB), '#f0c14d', 34) + path(poly(TUB), '#fff6d8', 26);
    s += path('M66 60A62 62 0 1 0 172 96', '#f0c14d', 6, '#fff6d8') + path('M20 60Q70 60 84 92C96 60 150 78 128 104C160 118 128 158 112 134C94 168 62 138 84 122C50 116 60 84 84 92', '#e06a72', 14) + path('M112 134Q80 200 200 206Q250 214 252 300Q340 320 344 200', '#e06a72', 9, 'none', .5);
    const V = [[14, 60], [70, 62], [90, 90], [130, 100], [110, 140], [90, 170], [150, 202], [200, 206], [246, 230], [252, 300], [330, 304], [344, 210]];
    const run = (k, sp, off) => ((t * sp + off) % 1);
    for (let i = 0; i < 3; i++) { const [x, y] = along(V, run(0, .13, i / 3)); s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="13" ry="10" fill="#d6273a" stroke="${INK}" stroke-width="2"/>`; const [a, b] = along(V, run(0, .13, i / 3 + .17)); s += `<rect x="${n(a - 9)}" y="${n(b - 9)}" width="18" height="18" rx="4" fill="${PURPLE}" stroke="${INK}" stroke-width="2"/>` }
    for (let i = 0; i < 5; i++) { const p = run(0, .16, i / 5), q = p < .1 ? [mix(118, 176, p * 10), 114] : null; const [x, y] = q || along(TUB, (p - .1) / .9 * .34), back = clamp((p - .55) / .3); if (p < .86) s += `<path d="M${n(mix(x, 214, back))} ${n(mix(y, 206, back) - 9)}l9 16h-18z" fill="#ff9f1c" stroke="${INK}" stroke-width="2"/>` }
    for (let i = 0; i < 10; i++) { const p = run(0, .1, i / 10), last = i === 0, [x, y] = p < .06 ? [mix(118, 176, p / .06), 124] : along(TUB, (p - .06) / .94), out = last ? 0 : clamp((p - .25 - (i % 4) * .13) / .08); if (out < 1) s += ball(x + 22 * out, y - 4 * out, 6, '#6db7f2').replace('/>', ` opacity="${n(1 - out)}"/>`) }
    const cap = { all: '①こす　②回収する　③捨てる', filter: '血球とタンパク質は、大きくて通れません', glu: 'グルコースは、近位尿細管で全部もどります', back: '水のほとんども、血液へもどります' }[m];
    if (m === 'filter') s += glowC(112, 112, 64, .3); if (m === 'glu') s += glowC(236, 146, 46, .4);
    return s + tag(46, 200, '糸球体', '#b3202f') + tag(300, 100, '尿細管', '#8a5a00') + tag(446, 250, '尿', '#8a5a00') + `<g transform="translate(14 268)"><ellipse cx="14" cy="0" rx="11" ry="8" fill="#d6273a"/>${text(32, 6, '血球', { a: 'start', s: 16 })}<rect x="84" y="-8" width="15" height="15" rx="3" fill="${PURPLE}"/>${text(104, 6, 'タンパク質', { a: 'start', s: 16 })}<path d="M14 18l9 15H5z" fill="#ff9f1c"/>${text(32, 32, '糖', { a: 'start', s: 16 })}<circle cx="92" cy="26" r="7" fill="#6db7f2"/>${text(104, 32, '水', { a: 'start', s: 16 })}</g>` + tag(240, 24, cap, RED) },
  drum(t) { const k = at(t, 1.2, 2.2), H = 200; let s = bg('#fffdf4') + `<rect x="80" y="70" width="120" height="${H}" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="82" y="${n(72 + (H - 6) * .985 * k)}" width="116" height="${n((H - 4) * (1 - .985 * k))}" rx="6" fill="#ffe08a"/>`;
    s += arrow(212, 160, 300, 160, BLUE, 9, k) + tag(370, 160, '99％もどす', BLUE, k) + path('M320 214H420L408 288H332Z', INK, 4, '#fff') + `<rect x="336" y="276" width="68" height="9" fill="#f0c14d"/>`;
    return s + tag(140, 46, '原尿 約150L', '#8a5a00') + tag(370, 312, '尿 約1.5L', '#8a5a00', .2 + .8 * k) + tag(300, 24, '1日分', PURPLE) },
  raa(t, o = {}) { const n0 = o.n || 5; return bg('#fff7ec') + relay([['血圧が下がります ⬇', '#dcebfb'], [o.names ? '「レンジ」レニン' : '腎臓が、レニンを出します', '#fdebc8'], [o.names ? '「アンパン」アンジオテンシンⅡ' : 'ACEで、アンジオテンシンⅡに', '#fbd9d9'], [o.names ? '「アルミ」アルドステロン' : '血管が縮む＋アルドステロン', '#ece2fb'], ['血圧が上がります ⬆', '#ffd3d3']].slice(0, n0), o.names ? 99 : t, o.step || 1.1, 48, 60) },
  blad(t, o = {}) { const u = o.out ? 1 - at(t % 5, .8, 3) : at(t % 6, .3, 4), R = 50 + 52 * u, y = 170; let s = bg('#fffdf4') + path('M130 30Q150 100 190 120M350 30Q330 100 290 120', '#f0c14d', 12);
    s += `<circle cx="240" cy="${y}" r="${n(R)}" fill="#fff" stroke="#c9635f" stroke-width="${n(mix(20, 9, u))}"/><clipPath id="bl"><circle cx="240" cy="${y}" r="${n(R - 5)}"/></clipPath><rect clip-path="url(#bl)" x="100" y="${n(y + R - 2 * R * (.15 + .75 * u))}" width="280" height="240" fill="#ffe08a"/>`;
    const op = o.out && t % 5 > .7 && u > .02, yb = y + R; s += path(`M232 ${n(yb)}V326M248 ${n(yb)}V326`, '#c9635f', 5); const gp = op ? 22 : 7; s += `<rect x="${240 - gp - 30}" y="${n(yb + 14)}" width="30" height="18" rx="6" fill="${op ? GREEN : RED}"/><rect x="${240 + gp}" y="${n(yb + 14)}" width="30" height="18" rx="6" fill="${op ? GREEN : RED}"/>`;
    if (op) for (let i = 0; i < 4; i++) s += ball(240, yb + ((t * 80 + i * 20) % 70), 5, '#f0c14d');
    return s + tag(84, 150, o.out ? '膀胱の筋：縮む' : '膀胱の筋：ゆるむ', '#b3402f') + tag(392, 300, o.out ? '出口：ゆるむ' : '出口：締まる', o.out ? GREEN : RED) + tag(240, 24, o.out ? '出すとき' : 'ためるとき（容量は約500mL）', PURPLE) },
};
/* ===== からだの水分と電解質 ===== */
const KC = '#7a5bb8', NC = '#e8862e', WATER = '#8ecbf5';
const ion = (x, y, k, o = 1, r = 14) => `<g opacity="${n(o)}"><circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${k ? KC : NC}" stroke="#fff" stroke-width="2"/>${text(x, y + 6, k ? 'K' : 'Na', { s: k ? 17 : 14, c: '#fff' })}</g>`;
const bodyD = 'M-34 -70Q0 -84 34 -70Q58 -62 58 -34V28Q58 42 47 42T36 28V-24V124Q36 138 20 138T4 124V46H-4V124Q-4 138 -20 138T-36 124V-24V28Q-36 42 -47 42T-58 28V-34Q-58 -62 -34 -70Z';
const man = (x, id, lv, t, c, lab, o = 1) => { const top = 170 - 180 + (1 - lv) * 0, y0 = 138 - 318 * lv; return `<g opacity="${n(o)}" transform="translate(${x} 166) scale(.95)"><clipPath id="${id}"><path d="${bodyD}" transform="translate(0 0)"/><circle cy="-104" r="26"/></clipPath><path d="${bodyD}" fill="#fff"/><circle cy="-104" r="26" fill="#fff"/><g clip-path="url(#${id})"><path d="M-80 ${n(y0)}${[...Array(17)].map((_, i) => 'L' + n(-80 + i * 10) + ' ' + n(y0 + 4 * Math.sin(i * .9 + t * 3))).join('')}V150H-80Z" fill="${WATER}"/></g><path d="${bodyD}" fill="none" stroke="${c}" stroke-width="4"/><circle cy="-104" r="26" fill="none" stroke="${c}" stroke-width="4"/>${text(0, 14, lab, { s: 26, c: BLUE })}</g>` };
const cellBox = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="#efe6fb" stroke="${PURPLE}" stroke-width="5"/>`;
const drift = (i, t, w, h) => [w * (.5 + .4 * Math.sin(i * 2.4 + t * .8)), h * (.5 + .36 * Math.cos(i * 1.7 + t * .9))];
const ecg = (x0, y, w, t, tall) => { const beat = u => { const g = (c, s, a) => a * Math.exp(-((u - c) ** 2) / (2 * s * s)); return g(.18, .025, tall ? 4 : 9) - g(.3, .009, 8) + g(.33, .011, 62) - g(.36, .01, 14) + g(.58, tall ? .028 : .05, tall ? 74 : 17) };
  let d = ''; const e = clamp(t / 2.6); for (let i = 0; i <= 220 * e; i++) d += (i ? 'L' : 'M') + n(x0 + w * i / 220) + ' ' + n(y - beat((i / 220 * 2.4) % 1)); return `<path d="${d}" fill="none" stroke="${tall ? RED : GREEN}" stroke-width="4" stroke-linejoin="round"/>` };
const wat = {
  body(t, o = {}) { const k = o.old ? at(t, 1.2, 1) : 0, a = o.old ? 150 : 240; let s = bg('#f4faff') + man(a, 'mA', .6 * at(t, .2, 1.4), t, INK, '60％');
    if (o.old) s += man(330, 'mB', mix(.6, .55, k), t, '#8a5a00', '55％', 1) + tag(330, 320, '高齢者', '#8a5a00') + tag(150, 320, '成人', INK) + (k > .5 ? text(424, 176, '💧', { s: 34 }) + text(424, 206, '少ない', { s: 17, c: RED }) : '');
    else s += tag(390, 120, '体重の60％が水', BLUE, at(t, 1.2, .8)) + tag(240, 320, '成人', INK);
    return s },
  split(t, o = {}) { const a = at(t, .5, 1), b = o.plain ? 0 : at(t, 2.2, 1); let s = bg('#fff');
    s += `<rect x="30" y="60" width="420" height="230" rx="18" fill="#fdebc8" stroke="${NC}" stroke-width="4"/>` + cellBox(54, 86, 196, 178) + `<circle cx="112" cy="174" r="26" fill="#d9c8f2"/>` + (b ? `<g opacity="${n(b)}"><rect x="356" y="62" width="62" height="226" fill="#fbc9cd"/>${[0, 1, 2, 3].map(i => `<ellipse cx="${387 + 9 * Math.sin(i * 2)}" cy="${n(70 + ((t * 40 + i * 58) % 214))}" rx="12" ry="8" fill="#e23b4a"/>`).join('')}</g>` : '');
    s += tag(152, 124, '細胞内液', PURPLE, a) + text(178, 192, '40％', { s: 36, c: PURPLE, o: a }) + tag(o.plain ? 350 : 303, 40, o.plain ? '細胞外液' : '細胞外液 合わせて20％', '#b85c0e', a);
    if (o.plain) s += text(350, 192, '20％', { s: 36, c: '#b85c0e', o: a }); else s += text(303, 168, '間質液', { s: 18, c: '#b85c0e', o: b }) + text(303, 200, '15％', { s: 26, c: '#b85c0e', o: b }) + `<g opacity="${n(b)}">${tag(387, 160, '血漿', RED)}${tag(387, 196, '5％', RED)}</g>`;
    return s + text(240, 320, '体重を100％としたときの、水の割合です', { s: 17 }) },
  ions(t, o = {}) { let s = bg('#fff3e4') + cellBox(110, 84, 260, 176); const hi = 1 + .15 * Math.sin(t * 5);
    for (let i = 0; i < 9; i++) { const [x, y] = drift(i, t, 230, 150); s += ion(125 + x, 97 + y, 1, o.hi === 'Na' ? .35 : 1, 14 * (o.hi === 'K' ? hi : 1)) }
    [[48, 90], [60, 170], [44, 250], [120, 284], [220, 286], [330, 284], [426, 260], [432, 176], [424, 92], [80, 130]].forEach(([x, y], i) => { s += ion(x + 9 * Math.sin(t + i * 2), y + 9 * Math.cos(t * 1.1 + i), 0, o.hi === 'K' ? .35 : 1, 14 * (o.hi === 'Na' ? hi : 1)) });
    s += ion(150, 172, 0, .9) + ion(410, 134, 1, .9);
    if (o.names) s += path('M118 92V252M118 92Q150 120 126 160M362 92V252M362 92Q330 120 354 160', KC, 7) + text(414, 226, '🎒', { s: 34 }) + tag(240, 62, '部屋の内＝カーテン＝カリウム', KC) + tag(240, 320, '外＝ナップサック＝ナトリウム', '#b85c0e');
    else s += tag(240, 62, '細胞の中：カリウムが多い', KC) + tag(240, 320, 'そと：ナトリウムが多い', '#b85c0e');
    return s },
  leak(t, o = {}) { const u = t % 7, br = at(u, 1, .5), up = o.crush ? at(u, 2, .7) : 1, go0 = o.crush ? 2.3 : 1.4; let s = bg('#fff7f2') + `<rect x="0" y="238" width="480" height="62" fill="#fbc9cd"/><path d="M0 238H480M0 300H480" stroke="#d6273a" stroke-width="4"/>`;
    [90, 240, 390].forEach((cx, c) => { const sq = o.crush ? 1 - .3 * at(u, .2, .6) * (1 - up) : 1; s += `<g transform="translate(${cx} 170) scale(1 ${n(sq)})"><ellipse rx="62" ry="46" fill="#efe6fb" stroke="${PURPLE}" stroke-width="4" ${br > .5 ? 'stroke-dasharray="26 16"' : ''}/></g>`;
      for (let i = 0; i < 5; i++) { const k = at(u, go0 + i * .35, 1.4), [dx, dy] = drift(i + c, u, 80, 50); s += ion(mix(cx - 40 + dx, cx - 40 + i * 18 + (u * 26) % 60, k), mix(145 + dy, 262 + (i % 2) * 14, k), 1, 1, 12) } });
    if (o.crush) s += `<rect x="40" y="${n(76 - 60 * up)}" width="400" height="44" rx="8" fill="#b9b4ab" stroke="${INK}" stroke-width="3" opacity="${n(1 - .9 * up)}"/>` + tag(240, 26, up < .5 ? '長く下じきになると、細胞がこわれます' : '救出すると、カリウムが一気に流れます', RED);
    else s += tag(240, 40, '細胞がこわれると…', PURPLE) + tag(240, 84, 'カリウムが血液に流れ出します', RED, at(u, 2, .6));
    return s + tag(56, 324, '血液', RED) + tag(330, 324, '血液のカリウムが増えます', KC, at(u, 3.4, .6)) },
  renal(t) { let s = bg('#fff7f2') + `<rect x="20" y="70" width="250" height="180" rx="22" fill="#fbdadd" stroke="${RED}" stroke-width="4"/><path d="M330 110C400 80 430 130 424 170S380 254 332 228C366 200 366 142 330 110Z" fill="#c9635f" stroke="${INK}" stroke-width="4"/>`;
    const c = Math.min(14, 3 + Math.floor(t * 2)); for (let i = 0; i < c; i++) { const [x, y] = drift(i, t * .6, 220, 150); s += ion(35 + x, 84 + y, 1, 1, 13) }
    s += arrow(276, 160, 326, 160, '#9a94a3', 8, 1) + text(304, 178, '❌', { s: 38 });
    return s + tag(145, 50, '血液のカリウム、増加中', RED) + tag(390, 284, '腎臓が弱ると…', '#b3402f') + tag(200, 316, '尿に捨てられず、たまります', KC) },
  heart(t) { const u = t % 8; let s = bg('#fffdf4'); for (let i = 0; i < 12; i++) s += `<path d="M${i * 42} 50V310" stroke="#f6dfe0" stroke-width="1.5"/>`; for (let i = 0; i < 7; i++) s += `<path d="M0 ${50 + i * 43}H480" stroke="#f6dfe0" stroke-width="1.5"/>`;
    s += ecg(20, 140, 440, u, 0) + (u > 2.6 ? ecg(20, 280, 440, u - 2.6, 1) : '') + tag(80, 40, 'ふつう', GREEN) + tag(110, 176, '高カリウム', RED);
    if (u > 5) s += arrow(330, 178, 312, 204, RED, 6, 1) + tag(384, 172, 'テントの形のT波', RED); return s },
  gut(t) { let s = bg('#fff7ec') + path('M70 70H380Q420 70 420 110T380 150H110Q70 150 70 190T110 230H330Q360 230 360 262V340', '#f0b48e', 44) + path('M70 70H380Q420 70 420 110T380 150H110Q70 150 70 190T110 230H330Q360 230 360 262V340', '#fbe2d0', 30);
    const P = u => { const L = [[70, 70], [390, 70], [420, 110], [390, 150], [100, 150], [70, 190], [100, 230], [330, 230], [360, 262], [360, 350]]; const f = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), k = f - i; return [mix(L[i][0], L[i + 1][0], k), mix(L[i][1], L[i + 1][1], k)] };
    for (let i = 0; i < 12; i++) { const [x, y] = P((t * .16 + i / 12) % 1); s += i % 2 ? ion(x, y, 1, 1, 12) : `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="${WATER}"/>` }
    return s + tag(240, 26, '下痢が続くと…', '#8a5a00') + tag(170, 292, 'カリウムも、いっしょに出ます', KC) + tag(170, 326, '→ 低カリウム血症', RED, at(t, 2, .6)) },
  low(t, o = {}) { const k = at(t, .5, 4), v = Math.round(mix(142, 118, k)), st = t < 2 ? 0 : t < 3.2 ? 1 : t < 4.4 ? 2 : 3; let s = bg('#f7f9ff') + `<rect x="50" y="62" width="56" height="230" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
    const Y = q => 280 - (q - 110) * 5.2; s += `<rect x="54" y="${n(Y(v))}" width="48" height="${n(288 - Y(v))}" rx="10" fill="${v < 135 ? '#f3a5ab' : '#ffc98f'}"/><path d="M42 ${Y(135)}H116" stroke="${RED}" stroke-width="4"/>` + text(148, Y(135) + 7, '135', { s: 20, c: RED }) + tag(100, 40, 'ナトリウム', '#b85c0e') + text(78, 322, v + '', { s: 24 });
    ['🤢 吐き気', '😪 うとうとする', '⚡ けいれんする'].forEach((x, i) => { const on = st > i; s += `<g opacity="${on ? 1 : .18}"><rect x="200" y="${66 + i * 78}" width="240" height="56" rx="18" fill="${['#fff3d9', '#ffe1c4', '#ffd0d3'][i]}" stroke="${INK}" stroke-width="${st === i + 1 ? 5 : 2}"/>${text(320, 102 + i * 78, x, { s: 23 })}</g>`; if (i < 2) s += arrow(320, 124 + i * 78, 320, 142 + i * 78, RED, 5, on ? 1 : .2) });
    return s + tag(320, 322, o.fall ? 'ふらつき・転倒にも注意' : '下がるほど、重くなります', RED) },
};
Object.assign(window.GMB_SCENES, {
  'からだの水分と電解質': { draw: wat, tip: {}, hint: {}, mean: {
    '細胞内液': ['🟣', '細胞の中にある水です。体重の40％で、いちばん多い水です。カリウムがたくさん溶けています。'], '細胞外液': ['🟠', '細胞のそとにある水です。体重の20％です。すきまの間質液と、血管の中の血漿に分かれます。ナトリウムが多いです。'],
    'カリウム': ['K', '細胞の「中」の主役です。血液に増えすぎると、心臓が止まるおそれがあります。'], 'ナトリウム': ['Na', '細胞の「そと」の主役です。食塩の成分で、水を引きつけます。'],
    '圧挫症候群': ['🧱', '長く下じきになった人を助け出したあと、こわれた筋肉からカリウムが一気に流れ、心臓があぶなくなる状態です。'], '高カリウム血症': ['⛺', '血液のカリウムが多すぎる状態です。心電図のT波が、テントのようにとがります。'], 'T波が高くとがり': ['📈', 'T波は、心室がもとにもどるときの波です。カリウムが多いと、高くとがります。'], 'T波': ['📈', '心室がもとにもどるときの、心電図の波です。'],
    '低ナトリウム血症': ['📉', '血液のナトリウムが薄い状態です。吐き気、うとうと、けいれんの順に、重くなります。'], '低カリウム血症': ['📉', '血液のカリウムが足りない状態です。下痢が続いたときなどに起こります。'], '電解質': ['⚡', '水に溶けると、電気を帯びる物質です。ナトリウムやカリウムのことです。'], '血漿': ['🩸', '血液の、液体の部分です。'], '間質液': ['💧', '細胞と細胞のすきまにある水です。'] }, rules: [
    [/高齢者は約|少しの水不足/, 'body', { old: 1 }], [/60％が水分|成人のからだ/, 'body', {}], [/間質液/, 'split', {}], [/細胞の中にあるのが/, 'split', { plain: 1 }], [/カーテン|ナップサック/, 'ions', { names: 1 }], [/ナトリウムは細胞のそと/, 'ions', { names: 1 }], [/陽イオン|電解質がちがいます/, 'ions', {}],
    [/下じき/, 'leak', { crush: 1 }], [/こわれると/, 'leak', {}], [/腎不全/, 'renal'], [/心電図|心停止/, 'heart'], [/下痢/, 'gut'], [/転倒/, 'low', { fall: 1 }], [/低ナトリウム血症（/, 'low', {}], [/バランスのくずれ/, 'leak', {}], [/./, 'ions', {}]] },
  '心臓のつくりと電気の道': { draw: heart, tip: HT, hint: { pump: '👆 心臓の4つの部屋を押すと、はたらきがわかります。' }, rules: [
    [/上の2つが心房/, 'pump', { cap: '上が心房、下が心室です' }], [/筋肉のポンプ/, 'pump', {}], [/全身を回った/, 'flow', { half: 1 }], [/肺で酸素を/, 'flow', { half: 2 }], [/壁が厚く/, 'pump', { hi: 'lv', wall: 1, cap: '左心室は、全身へ送ります' }], [/送り出す量/, 'pump', { same: 1, cap: '送り出す量は、右も左も同じです' }], [/1つの輪/, 'flow', {}],
    [/電気が伝わる順番|そこから|電気の合図/, 'elec', {}], [/合図を出すのは/, 'elec', { cap: '⚡ 出発は、洞房結節です' }], [/横紋筋/, 'pump', { cap: '自分の意思では、動かせません' }], [/不応期/, 'refract'], [/同室の|「どう」は/, 'elec', { names: 1 }], [/./, 'flow', {}]] },
  '息を吸うしくみ': { draw: breath, tip: { lung: '肺：自分では動けません。胸が広がると、つられてふくらみます。' }, hint: {}, rules: [
    [/自分で動く筋肉/, 'move', { cap: '肺は、つられて動くだけです' }], [/息を吸うとき|吸うとき働く/, 'move', { hi: 'm' }], [/さらに強く/, 'press', { cap: '吸うと、陰圧がさらに強くなります' }], [/引っぱり/, 'press', { cap: '引っぱられているので、しぼみません' }], [/胸腔内圧/, 'press', {}], [/肺静脈/, 'gas'], [/命令を出す/, 'brain', { slow: 1 }], [/水素イオン.*延髄/, 'brain', {}], [/./, 'move', {}]] },
  '飲みこみと食道・胃': { draw: swal, tip: {}, hint: {}, rules: [
    [/口からのど/, 'go', { from: 0, to: .42, dur: 4 }], [/のどを通る/, 'go', { from: .36, to: .78, dur: 4 }], [/遅れると/, 'go', { wrong: 1, dur: 5 }], [/気管のふた/, 'go', { from: .36, to: .78, hi: 'lid', dur: 4 }], [/最後の/, 'go', { from: .7, to: 1, dur: 4 }],
    [/25cm/, 'narrow', { cm: 1 }], [/こすれ/, 'narrow', { layer: 1 }], [/3つあり|つまりやすく/, 'narrow', {}], [/ペプシノゲン|胃自身|胃のはたらき/, 'pepsin'], [/腹膜/, 'retro'], [/./, 'go', {}]] },
  '腎臓と尿ができるしくみ': { draw: kid, tip: {}, hint: {}, rules: [
    [/背骨の両側|少し低い/, 'pos'], [/血球と/, 'neph', { m: 'filter' }], [/尿に糖|グルコースとアミノ酸/, 'neph', { m: 'glu' }], [/150L/, 'drum'], [/レンジ|順番です/, 'raa', { names: 1 }], [/ためるとき/, 'blad', {}], [/出すときは/, 'blad', { out: 1 }], [/膀胱/, 'blad', {}],
    [/レニンを出します/, 'raa', { n: 2, step: 1.4 }], [/ACE/, 'raa', { n: 3 }], [/リレー|血管を縮め/, 'raa', {}], [/./, 'neph', {}]] },
});

window.GMB_SCENE = function (box, name) {
  const S = window.GMB_SCENES[name]; if (!S) return null;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const w = document.createElement('div'); w.className = 'mt-anime';
  w.innerHTML = '<svg viewBox="0 0 480 340" role="img" xmlns="http://www.w3.org/2000/svg"></svg><p class="mt-tip" aria-live="polite"></p><button type="button" class="mt-again">🔁 この動きをもう一度</button>';
  box.appendChild(w); const svg = w.querySelector('svg'), tip = w.querySelector('.mt-tip');
  let sc = 'cell', opt = {}, t0 = performance.now(), last = 0;
  const paint = t => { svg.innerHTML = S.draw[sc](t, opt || {}) };
  const loop = now => { if (!w.isConnected || !w.getClientRects().length) return; if (now - last > 38) { last = now; paint((now - t0) / 1000) } requestAnimationFrame(loop) };
  const start = () => { t0 = performance.now(); if (still) paint(9.5) };
  const hint = () => { tip.textContent = (S.hint || {})[sc] || '' };
  svg.addEventListener('pointerdown', e => { const g = e.target.closest('[data-k]'); if (g) tip.textContent = S.tip[g.dataset.k] });
  w.querySelector('.mt-again').onclick = start;
  if (!still) requestAnimationFrame(loop);
  return { step(line) { const r = S.rules.find(x => x[0].test(line)); sc = r[1]; opt = r[2]; svg.setAttribute('aria-label', line); hint(); start() },
           at(t) { paint(t) } };
};
})();
