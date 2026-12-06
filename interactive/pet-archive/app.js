/* 宠物档案 · 小程序 UI —— 由 Figma 原型（宠物档案 App v1）导出的数据驱动渲染：
   每个节点按 Figma 的位置 / 自动布局 / 样式还原，点击按 Figma 原型连线执行，
   另外加上 Figma 做不到的真实状态（切换宠物、筛选、开关、新增 / 删除记录与提醒、输入内容），存在 localStorage。 */
(() => {
'use strict';
const P = window.PET, S = P.S, V = P.V, M = P.M;
const qs = new URLSearchParams(location.search);
const BASE_H = 844, H = Math.max(700, +(qs.get('h') || BASE_H));
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches || qs.has('nomotion');
const APP = document.getElementById('app');
APP.style.height = H + 'px';
const LS_KEY = 'pet-archive-demo-v1';
const ROOT_IDS = { home: '54:148', homeB: '84:6080', arch: '54:300', archB: '84:6281', rec: '83:5146', rem: '83:5235', add: '54:436', reminders: '54:530', newRem: '54:705' };
const PET_SCR = { '54:148': '84:6080', '54:300': '84:6281' };
const PET_SCR_R = { '84:6080': '54:148', '84:6281': '54:300' };

/* ---------------- state ---------------- */
const fresh = () => ({ pet: '豆包', v: {}, txt: {}, filt: {}, recs: { '豆包': [], '年糕': [] }, del: {}, rems: [], remDel: {}, seq: 1 });
let ST;
try { ST = Object.assign(fresh(), JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) { ST = fresh(); }
const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(ST)); } catch (e) {} };

/* ---------------- helpers ---------------- */
const FW = { Thin: 100, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, 'Semi Bold': 600, Bold: 700, ExtraBold: 800, Black: 900 };
const FF = f => /DM Sans/.test(f) ? '"PetDM","PetSC",sans-serif' : '"PetSC","PingFang SC","Microsoft YaHei",sans-serif';
const rgba = (hex, o) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${o == null ? 1 : o})`; };
const paintCss = (p, w, h) => {
  if (p.s) return { c: rgba(p.s, p.o) };
  if (p.g === 'GRADIENT_LINEAR') {
    const [[a, b, tx], [c, d, ty]] = p.m, det = a * d - b * c;
    const inv = (gx, gy) => { const x = gx - tx, y = gy - ty; return [(d * x - b * y) / det, (-c * x + a * y) / det]; };
    const [x0, y0] = inv(0, .5), [x1, y1] = inv(1, .5);
    const ang = Math.atan2((x1 - x0) * w, -(y1 - y0) * h) * 180 / Math.PI;
    return { img: `linear-gradient(${ang.toFixed(1)}deg,${p.st.map(s => rgba(s[0], s[1] * (p.o ?? 1)) + ' ' + (s[2] * 100).toFixed(1) + '%').join(',')})` };
  }
  return null;
};
const fillCss = (fills, st, w, h) => {
  if (!Array.isArray(fills) || !fills.length) return;
  const L = fills.map(p => paintCss(p, w, h)).filter(Boolean);
  if (L.length === 1 && L[0].c) { st.backgroundColor = L[0].c; return; }
  st.backgroundImage = L.slice().reverse().map(x => x.img || `linear-gradient(${x.c},${x.c})`).join(',');
};
const textOf = n => n.t === 'TEXT' ? (ST.txt[n.i] ?? n.ch) : (n.c || []).filter(c => !c.hid).map(textOf).filter(Boolean).join('|');
const walk = (n, f) => { f(n); (n.c || []).forEach(c => walk(c, f)); };
const findN = (n, pred) => { let r = null; walk(n, x => { if (!r && pred(x)) r = x; }); return r; };
const texts = n => { const L = []; walk(n, x => { if (x.t === 'TEXT' && !x.hid) L.push(x); }); return L; };
const clone = o => JSON.parse(JSON.stringify(o));
let uid = 0;

/* ---------------- renderer ---------------- */
function render(n, par, scr, isRoot) {
  const e = document.createElement('div');
  const st = e.style;
  e.className = 'n';
  const inFlow = par && par.lm && !n.abs;
  if (isRoot) { st.position = 'absolute'; st.left = '0'; st.top = '0'; }
  else if (!inFlow) {
    st.position = 'absolute'; st.left = n.x + 'px';
    if (par && par.__root && n.y + n.h >= BASE_H - .5 && n.y > 120) {
      st.bottom = '0'; st.top = 'auto'; st.zIndex = '6'; e.classList.add('dock');
    } else st.top = n.y + 'px';
  } else { st.position = 'relative'; st.flex = 'none'; }
  const autoW = n.lm === 'HORIZONTAL' && n.lh === 'H' && !isRoot && n.t !== 'TEXT';
  const autoH = n.lm === 'VERTICAL' && n.lv === 'H' && !isRoot && n.t !== 'TEXT';
  if (isRoot) { st.width = n.w + 'px'; st.height = H + 'px'; }
  else {
    if (!autoW) st.width = n.w + 'px';
    if (par && par.__root && par.lm === 'VERTICAL' && inFlow && (n.ov || (n.h > 400 && n.lv !== 'H' && !par.c.some(c => c.ov)))) { st.flex = '1 1 0'; st.minHeight = '0'; }
    else if (par && par.__root && !par.lm && !inFlow && n.y <= 120 && n.y + n.h >= BASE_H - .5 && n.h > 400) { st.bottom = '0'; }
    else if (!autoH) st.height = n.h + 'px';
  }
  if (n.hid) st.display = 'none';
  if (n.op != null) st.opacity = n.op;
  if (n.t !== 'TEXT' && !(n.svg && V[n.svg])) fillCss(n.f, st, n.w, n.h);
  if (n.t === 'ELLIPSE' && !n.svg) st.borderRadius = '50%';
  else if (Array.isArray(n.cr)) st.borderRadius = n.cr.map(r => r + 'px').join(' ');
  else if (n.cr) st.borderRadius = n.cr + 'px';
  const sh = [];
  (n.fx || []).forEach(f => { if (f.t === 'D' || f.t === 'I') sh.push(`${f.t === 'I' ? 'inset ' : ''}${f.x}px ${f.y}px ${f.r}px ${f.s}px ${rgba(f.c, f.a)}`); else if (f.t === 'BACKGROUND_BLUR') st.backdropFilter = st.webkitBackdropFilter = `blur(${f.r / 2}px)`; else if (f.t === 'LAYER_BLUR') st.filter = `blur(${f.r / 2}px)`; });
  if (sh.length) st.boxShadow = sh.join(',');
  if (n.clip && !n.ov) st.overflow = 'hidden';
  if (n.ov) { e.classList.add('scroll'); st.overflowX = 'hidden'; st.overflowY = 'auto'; }
  if (n.lm) {
    st.display = n.hid ? 'none' : 'flex';
    st.flexDirection = n.lm === 'HORIZONTAL' ? 'row' : 'column';
    const [pt, pr, pb, pl] = n.pad; st.padding = `${pt}px ${pr}px ${pb}px ${pl}px`;
    st.justifyContent = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', SPACE_BETWEEN: 'space-between' }[n.pa] || 'flex-start';
    st.alignItems = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', BASELINE: 'baseline' }[n.ca] || 'flex-start';
    if (n.pa !== 'SPACE_BETWEEN') st.gap = (n.wrap != null ? n.wrap + 'px ' : '') + n.gap + 'px';
    if (n.wrap != null) { st.flexWrap = 'wrap'; st.alignContent = 'flex-start'; if (n.pa === 'SPACE_BETWEEN') st.rowGap = n.wrap + 'px'; }
  }
  if ((n.mc === 'Toggle' || n.n === 'Toggle') && n.lm === 'HORIZONTAL') {
    st.justifyContent = /On=true/.test(n.vp || '') ? 'flex-end' : 'flex-start';
  }
  if (e.classList.contains('dock')) {
    const bg = st.backgroundColor || '#ffffff';
    if (!st.backgroundColor) st.backgroundColor = bg;
    const extra = Math.max(0, H - BASE_H);
    if (extra) st.boxShadow = (st.boxShadow ? st.boxShadow + ',' : '') + `0 ${extra}px 0 0 ${bg}`;
  }
  if (n.t === 'TEXT') renderText(n, e);
  else if (n.svg) {
    e.innerHTML = V[n.svg] || '';
    const s = e.firstElementChild;
    if (s) { const sw = +s.getAttribute('width'), sh2 = +s.getAttribute('height'); s.style.cssText = `position:absolute;left:${n.arc ? 0 : ((n.w - sw) / 2).toFixed(2)}px;top:${n.arc ? 0 : ((n.h - sh2) / 2).toFixed(2)}px;overflow:visible`; }
    st.overflow = 'visible';
  } else if (n.c) {
    n.__root = !!isRoot;
    n.c.forEach(c => { const ce = render(c, n, scr, false); e.appendChild(ce); });
  }
  if (n.sk && n.sk.length && !n.svg && n.t !== 'TEXT') {
    const k = document.createElement('i'); k.className = 'sk';
    const w = n.sw, col = (paintCss(n.sk[0]) || {}).c || 'transparent';
    const inset = n.sa === 'OUTSIDE' ? -(Array.isArray(w) ? 0 : w) : n.sa === 'CENTER' ? -(Array.isArray(w) ? 0 : w) / 2 : 0;
    k.style.cssText = `inset:${inset}px;border-style:${n.dash ? 'dashed' : 'solid'};border-color:${col};border-width:${Array.isArray(w) ? w.map(x => x + 'px').join(' ') : w + 'px'};border-radius:${st.borderRadius ? (n.sa === 'CENTER' || n.sa === 'OUTSIDE') && !Array.isArray(n.cr) && n.cr ? (n.cr - inset) + 'px' : st.borderRadius : '0'}`;
    e.appendChild(k);
  }
  if (n.a) {
    e.classList.add('hit'); e.dataset.i = n.i; e.tabIndex = 0; e.setAttribute('role', 'button');
    const lab = textOf(n).replace(/\|/g, ' ').trim(); if (lab) e.setAttribute('aria-label', lab.slice(0, 40)); else e.setAttribute('aria-label', n.n);
  }
  e.__n = n; if (n.i) scr.map.set(n.i, e);
  if (n.n) e.dataset.n = n.n;
  return e;
}
function renderText(n, e) {
  const st = e.style, sg = (n.sg && n.sg.length) ? n.sg : [{ ff: 'Noto Sans SC', fs: 'Regular', sz: 14, lh: 'a', c: [] , a: 0, b: 0 }], s0 = sg[0];
  const val = ST.txt[n.i];
  st.whiteSpace = n.ar === 'WIDTH_AND_HEIGHT' ? 'pre' : 'pre-wrap';
  st.textAlign = { L: 'left', C: 'center', R: 'right', J: 'justify' }[n.ta] || 'left';
  if (n.ar === 'WIDTH_AND_HEIGHT' && val != null) { st.width = 'auto'; st.minWidth = n.w + 'px'; }
  if (n.ar === 'WIDTH_AND_HEIGHT' && n.ta === 'R' && val != null) { st.minWidth = ''; }
  const css = s => `font-family:${FF(s.ff)};font-weight:${FW[s.fs] || 400};font-size:${s.sz}px;color:${s.c && s.c[0] ? (paintCss(s.c[0]) || {}).c : '#000'};letter-spacing:${s.ls || 0}px;line-height:${s.lh === 'a' ? 'normal' : s.lh + 'px'}${s.td === 'UNDERLINE' ? ';text-decoration:underline' : s.td === 'STRIKETHROUGH' ? ';text-decoration:line-through' : ''}`;
  st.cssText += ';' + css(s0);
  if (n.trunc) { st.overflow = 'hidden'; st.textOverflow = 'ellipsis'; if (n.trunc > 1) { st.display = '-webkit-box'; st.webkitLineClamp = n.trunc; st.webkitBoxOrient = 'vertical'; } else st.whiteSpace = 'nowrap'; }
  if (sg.length === 1 || val != null) e.textContent = val != null ? val : n.ch;
  else sg.forEach(s => { const sp = document.createElement('span'); sp.style.cssText = css(s); sp.textContent = n.ch.slice(s.a, s.b); e.appendChild(sp); });
}

/* ---------------- screen model ---------------- */
const cache = new Map();
const stage = document.getElementById('stage'), layer = document.getElementById('layer'), toastLayer = document.getElementById('toasts');
function build(id) {
  const scr = { id, map: new Map() };
  const node = prepare(id);
  scr.node = node;
  scr.el = render(node, null, scr, true);
  scr.el.classList.add('screen');
  scr.el.dataset.sid = id;
  if (M[id].kind !== 'screen') scr.el.classList.add('ov-root');
  bind(scr);
  return scr;
}
function getScr(id) {
  let s = cache.get(id);
  if (!s) { s = build(id); cache.set(id, s); }
  return s;
}
const invalidate = (...ids) => ids.forEach(id => { const s = cache.get(id); if (s && s !== cur && !overlays.includes(s)) { s.el.remove(); cache.delete(id); } });

/* 每次构建前，按状态改 Figma 节点：开关 / 变体、新增与删除的记录和提醒、宠物 */
function prepare(id) {
  const node = clone(S[id]);
  // variants
  const vfix = n => { (n.c || []).forEach((c, i) => { if (c.alt && ST.v[c.i]) { const a = c.alt; n.c[i] = Object.assign(clone(a), { a: c.a, alt: Object.assign(clone(c), { alt: undefined }) }); n.c[i].alt.vp = c.vp; } vfix(n.c[i]); }); };
  vfix(node);
  // records list (archive & home)
  const pet = id === '84:6281' || id === '84:6080' ? '年糕' : '豆包';
  if (['54:300', '84:6281', '54:148', '84:6080'].includes(id)) {
    const list = id === '54:300' || id === '84:6281' ? findN(node, x => x.n === 'RecordsCard') : findN(node, x => x.n === 'RecentRecords');
    if (list) {
      const items = list.c.filter(c => c.mc === 'RecordItem');
      const tmpl = items[0];
      const firstIdx = list.c.indexOf(tmpl);
      const added = (ST.recs[pet] || []).map(r => { const c = clone(tmpl); c.i = 'new:' + r.id; relabelRecord(c, r, id === '54:148' || id === '84:6080'); c.__rec = r.id; return c; });
      list.c = list.c.filter(c => !(c.mc === 'RecordItem' && ST.del[id + '|' + recKey(c)]));
      list.c.splice(firstIdx, 0, ...added);
      if (id === '54:148' || id === '84:6080') { let k = 0; list.c = list.c.filter(c => c.mc !== 'RecordItem' || ++k <= 3); }
    }
  }
  if (id === '54:530') {
    const rows = []; walk(node, x => { if (x.mc === 'ReminderRow') rows.push(x); });
    const host = findN(node, x => (x.c || []).some(c => c.mc === 'ReminderRow'));
    if (host) {
      host.c = host.c.filter(c => !(c.mc === 'ReminderRow' && ST.remDel[recKey(c)]));
      const tmpl = rows[0]; const at = host.c.findIndex(c => c.mc === 'ReminderRow');
      const added = ST.rems.map(r => { const c = clone(tmpl); c.i = 'newr:' + r.id; relabelRem(c, r); c.__rem = r.id; return c; });
      host.c.splice(Math.max(0, at), 0, ...added);
    }
  }
  return node;
}
const recKey = n => texts(n).map(t => t.ch).join('|');
const FIRST_TEXTS = n => texts(n);
function relabelRecord(c, r, home) {
  const T = FIRST_TEXTS(c); // title, meta, date
  if (T[0]) { T[0].ch = r.title; T[0].sg = [T[0].sg[0]]; T[0].ar = 'WIDTH_AND_HEIGHT'; }
  if (T[1]) { T[1].ch = home ? `${r.pet} · ${r.meta}` : r.meta; T[1].sg = [T[1].sg[0]]; }
  if (T[2]) { T[2].ch = r.date; T[2].sg = [T[2].sg[0]]; }
}
function relabelRem(c, r) {
  const T = FIRST_TEXTS(c);
  if (T[0]) { T[0].ch = r.title; T[0].sg = [T[0].sg[0]]; }
  if (T[1]) { T[1].ch = `${r.pet} · ${r.rep}`; T[1].sg = [T[1].sg[0]]; }
  if (T[2]) { T[2].ch = r.rel; T[2].sg = [T[2].sg[0]]; }
  if (T[3]) { T[3].ch = r.date; T[3].sg = [T[3].sg[0]]; }
  const ic = findN(c, x => x.svg && x.mc && /^icon\//.test(x.mc));
  const want = { 疫苗: 'icon/syringe', 驱虫: 'icon/pill', 洗澡: 'icon/bath', 换粮: 'icon/food' }[r.type];
  if (ic && want) { const donor = ICON_BY_MC[want]; if (donor) ic.svg = donor; }
}
const ICON_BY_MC = {}; Object.values(S).forEach(f => walk(f, x => { if (x.mc && /^icon\//.test(x.mc) && x.svg && !ICON_BY_MC[x.mc]) ICON_BY_MC[x.mc] = x.svg; }));

/* 绑定：筛选 / 记录详情 / 提醒详情跟着点进来的那一条变 */
function bind(scr) {
  applyFilters(scr);
}
const FILT_RE = { 疫苗: /疫苗|联/, 驱虫: /驱虫/, 洗澡: /洗澡/, 换粮: /换粮/ };
function chipGroups(scr) {
  const G = [];
  scr.map.forEach(el => {
    const n = el.__n; if (!n || !(n.c || []).length) return;
    const chips = n.c.filter(c => c.mc === 'Chip');
    if (chips.length >= 2 && chips.some(c => textOf(c) === '全部')) G.push({ host: n, chips });
  });
  return G;
}
function applyFilters(scr) {
  chipGroups(scr).forEach(g => {
    const on = g.chips.map(c => scr.map.get(c.i)).filter(Boolean).find(el => /On/.test(el.__n.vp || '') && el.style.display !== 'none');
    const lab = on ? textOf(on.__n) : '全部';
    const re = FILT_RE[lab];
    const isRem = scr.id === '54:530';
    scr.map.forEach(el => {
      const n = el.__n; if (!n) return;
      if ((isRem && n.mc === 'ReminderRow') || (!isRem && n.mc === 'RecordItem')) {
        const t = texts(n)[0]; const title = t ? (ST.txt[t.i] ?? t.ch) : '';
        el.style.display = n.hid ? 'none' : (!re || re.test(title)) ? (n.lm ? 'flex' : '') : 'none';
      }
    });
    scr.el.querySelectorAll('[data-empty]').forEach(x => x.remove());
  });
}

/* ---------------- navigation engine ---------------- */
let cur = null; const hist = []; const overlays = [];
let busy = false;
const DUR = ms => REDUCE ? 0 : ms;
const anim = (el, kf, o) => { if (REDUCE || !o.duration) { return Promise.resolve(); } const a = el.animate(kf, Object.assign({ fill: 'both' }, o)); return a.finished.catch(() => {}).then(() => { try { a.cancel(); } catch (e) {} }); };
const EASE = { out: 'cubic-bezier(0,0,.58,1)', inout: 'cubic-bezier(.42,0,.58,1)', push: 'cubic-bezier(.2,.8,.2,1)' };

function petTarget(to, srcNode) {
  const lab = srcNode ? textOf(srcNode) : '';
  if (PET_SCR_R[to]) { ST.pet = '年糕'; return to; }
  if (PET_SCR[to]) {
    if (/豆包/.test(lab) && srcNode && (srcNode.mc === 'Chip' || /^Pet\//.test(srcNode.n))) { ST.pet = '豆包'; return to; }
    if (ST.pet === '年糕') return PET_SCR[to];
  }
  return to;
}
function relRect(el) {
  const a = el.getBoundingClientRect(), b = APP.getBoundingClientRect();
  const k = b.width / APP.offsetWidth || 1;
  return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k };
}
function ensureVisible(el) {
  const sc = el.closest('.scroll'); if (!sc) return;
  const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
  if (r.top < b.top + 8) sc.scrollTop -= (b.top - r.top) + 16;
  else if (r.bottom > b.bottom - 96) sc.scrollTop += r.bottom - b.bottom + 104;
}
function radiusOf(el) { const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; return r; }
async function go(to, opt = {}) {
  closeAllOverlays(true);
  const prev = cur;
  const next = getScr(to);
  if (opt.ctx) next.ctx = opt.ctx; else if (!opt.keepCtx) next.ctx = null;
  if (opt.bindRec) bindRecord(next, opt.bindRec);
  if (opt.bindRem) bindReminder(next, opt.bindRem);
  if (next === prev) return;
  if (opt.resetScroll !== false && !opt.back) next.el.querySelectorAll('.scroll').forEach(s => { s.scrollTop = 0; });
  if (!next.el.isConnected) stage.appendChild(next.el);
  next.el.style.zIndex = 2; if (prev) prev.el.style.zIndex = 1;
  next.el.classList.add('on'); next.el.removeAttribute('inert');
  cur = next; save();
  const a = opt.anim || 'none';
  busy = true;
  try {
    if (a === 'push' || a === 'pushBack') {
      const d = DUR(opt.dur || 350), back = a === 'pushBack';
      const ps = prev && anim(prev.el, [{ transform: 'none' }, { transform: `translateX(${back ? 100 : -28}%)` }], { duration: d, easing: EASE.push });
      if (back) { next.el.style.zIndex = 1; prev && (prev.el.style.zIndex = 2); }
      await Promise.all([anim(next.el, [{ transform: `translateX(${back ? -28 : 100}%)` }, { transform: 'none' }], { duration: d, easing: EASE.push }), ps]);
    } else if (a === 'fade') {
      await anim(next.el, [{ opacity: 0 }, { opacity: 1 }], { duration: DUR(opt.dur || 300), easing: EASE.out });
    } else if (a === 'expand' && opt.from) {
      const r = opt.from, R = opt.radius || 22, W = APP.offsetWidth, HH = APP.offsetHeight;
      const ins = `inset(${r.y}px ${W - r.x - r.w}px ${HH - r.y - r.h}px ${r.x}px round ${R}px)`;
      await Promise.all([
        anim(next.el, [{ clipPath: ins }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: DUR(400), easing: EASE.out }),
        anim(next.el, [{ opacity: .35 }, { opacity: 1, offset: .55 }, { opacity: 1 }], { duration: DUR(400), easing: EASE.out })
      ]);
    } else if (a === 'collapse' && prev) {
      next.el.style.zIndex = 1; prev.el.style.zIndex = 2;
      let r = null, R = 22;
      const tgt = opt.el && [...next.map.values()].find(x => x.__n && x.__n.n === opt.el && x.offsetParent);
      if (tgt) { ensureVisible(tgt); r = relRect(tgt); R = radiusOf(tgt) || 16; }
      if (!r) r = { x: 16, y: 200, w: APP.offsetWidth - 32, h: 120 };
      const W = APP.offsetWidth, HH = APP.offsetHeight;
      const ins = `inset(${r.y}px ${W - r.x - r.w}px ${HH - r.y - r.h}px ${r.x}px round ${R}px)`;
      await Promise.all([
        anim(prev.el, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: ins }], { duration: DUR(350), easing: EASE.inout }),
        anim(prev.el, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: DUR(350), easing: EASE.inout })
      ]);
    }
  } finally {
    busy = false;
    if (prev && prev !== cur) { prev.el.classList.remove('on'); prev.el.setAttribute('inert', ''); prev.el.style.zIndex = ''; }
    cur.el.style.zIndex = '';
    document.dispatchEvent(new CustomEvent('pet:screen', { detail: { id: cur.id, name: M[cur.id].n } }));
    window.parent !== window && window.parent.postMessage({ type: 'pet:screen', id: cur.id, name: M[cur.id].n }, '*');
  }
}
function nav(act, srcNode, srcEl) {
  let to = petTarget(act.to, srcNode);
  const opt = { anim: act.anim, dur: act.dur, ctx: act.ctx || null };
  if (act.anim === 'expand' && srcEl) { opt.from = relRect(srcEl); opt.radius = radiusOf(srcEl); }
  if (act.anim === 'collapse') opt.el = act.el;
  if (srcNode && (srcNode.mc === 'RecordItem')) opt.bindRec = recFromNode(srcNode);
  if (srcNode && (srcNode.mc === 'ReminderRow')) opt.bindRem = remFromNode(srcNode);
  // 历史：tab 切换清空；收起 / 返回目标正好是上一屏时出栈
  const isTab = srcNode && /^Tab\//.test(srcNode.n);
  if (isTab) hist.length = 0;
  else if (hist.length && hist[hist.length - 1] === to) { hist.pop(); opt.back = true; }
  else if (cur) { hist.push(cur.id); if (hist.length > 40) hist.shift(); }
  if (act.anim === 'collapse' || act.anim === 'pushBack') opt.back = true;
  return go(to, opt);
}
function back() {
  const to = hist.pop();
  if (!to) return go(ST.pet === '年糕' ? '84:6080' : '54:148', { anim: 'fade', dur: 250 });
  return go(to, { anim: 'pushBack', dur: 350, back: true, keepCtx: true });
}

/* ---------------- overlays & toasts ---------------- */
async function openOverlay(id, src) {
  const s = build(id); // 每次新建：弹层里的临时输入不残留
  s.src = src || null;
  layer.appendChild(s.el); s.el.classList.add('on');
  overlays.push(s);
  if (cur) cur.el.setAttribute('inert', '');
  overlays.slice(0, -1).forEach(o => o.el.setAttribute('inert', ''));
  enhanceOverlay(s);
  await overlayAnim(s, true);
}
async function overlayAnim(s, open) {
  const scrim = [...s.map.values()].find(x => x.__n && x.__n.n === 'Scrim');
  const sheet = [...s.map.values()].find(x => x.__n && /^(Sheet|DialogCard)$/.test(x.__n.n) && x.parentElement === s.el);
  const d = DUR(open ? 300 : 240), e = open ? EASE.out : EASE.inout;
  const L = [];
  if (sheet && sheet.__n.n === 'Sheet') {
    L.push(anim(sheet, open ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: d, easing: e }));
    if (scrim) L.push(anim(scrim, open ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: e }));
  } else if (sheet) {
    L.push(anim(sheet, open ? [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 1 }, { opacity: 0, transform: 'scale(.96)' }], { duration: d, easing: e }));
    if (scrim) L.push(anim(scrim, open ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: e }));
  } else L.push(anim(s.el, open ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: e }));
  if (!open) s.el.style.pointerEvents = 'none';
  await Promise.all(L);
}
async function closeOverlay() {
  const s = overlays.pop(); if (!s) return;
  const top = overlays[overlays.length - 1];
  if (top) top.el.removeAttribute('inert'); else if (cur) cur.el.removeAttribute('inert');
  await overlayAnim(s, false);
  s.el.remove();
}
function closeAllOverlays(instant) {
  while (overlays.length) { const s = overlays.pop(); s.el.remove(); }
  if (cur) cur.el.removeAttribute('inert');
}
async function swapOverlay(id, src) {
  const s = overlays.pop();
  if (s) s.el.remove();
  if (!overlays.length && cur) cur.el.removeAttribute('inert');
  await openOverlay(id, src || (s && s.src));
}
let toastT = null, toastEl = null;
function toast(id) {
  const f = S[id]; const pill = f.c.find(c => /Pill/.test(c.n)) || f.c[0];
  hideToast(true);
  const sc = { id, map: new Map() };
  const el = render(clone(pill), null, sc, false);
  el.style.position = 'absolute'; el.style.left = pill.x + 'px'; el.style.top = ''; el.style.bottom = (BASE_H - pill.y - pill.h) + 'px';
  el.classList.add('toast'); el.setAttribute('role', 'status');
  el.querySelectorAll('.hit').forEach(x => { x.classList.remove('hit'); x.removeAttribute('tabindex'); x.removeAttribute('role'); });
  el.classList.remove('hit'); el.removeAttribute('tabindex'); el.removeAttribute('role');
  toastLayer.appendChild(el); toastEl = el;
  anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: DUR(200), easing: EASE.out });
  clearTimeout(toastT); toastT = setTimeout(() => hideToast(), 1500);
  document.dispatchEvent(new CustomEvent('pet:toast', { detail: { id, name: M[id].n, t: performance.now() } }));
}
function hideToast(instant) {
  clearTimeout(toastT);
  const el = toastEl; if (!el) return; toastEl = null;
  if (instant || REDUCE) { el.remove(); document.dispatchEvent(new CustomEvent('pet:toasthide', { detail: { t: performance.now() } })); return; }
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove());
  document.dispatchEvent(new CustomEvent('pet:toasthide', { detail: { t: performance.now() } }));
}
// 点任意位置立刻收起提示（提示本身不拦截点击）
document.addEventListener('pointerdown', () => { if (toastEl) hideToast(); }, true);

/* ---------------- run actions ---------------- */
async function runToast(act, srcNode, srcEl) {
  const f = S[act.to];
  const follow = (f.tmo && f.tmo[0]) || (f.a && f.a[0]) || { k: 'close' };
  const name = M[act.to].n;
  // 真实状态：保存记录 / 删除 / 新建提醒 …
  sideEffect(name, srcNode);
  if (follow.k === 'close') { if (act.swap) await closeOverlay(); }
  else if (follow.k === 'nav') { await nav(follow, null, null); }
  if (name === 'Toast/记录已删除' || name === 'Toast/提醒已删除') { closeAllOverlays(); await back(); }
  toast(act.to);
}
async function run(n, el) {
  if (!n.a) return;
  for (const act of n.a) {
    switch (act.k) {
      case 'nav': await nav(act, n, el); break;
      case 'back': {
        if (cur && cur.ctx && cur.ctx.back && !overlays.length) { const b = cur.ctx.back; await nav(b, null, null); }
        else await back();
        break;
      }
      case 'overlay': await openOverlay(act.to, { node: n, el, scr: ownerScr(el) }); break;
      case 'swap': await swapOverlay(act.to); break;
      case 'close': await onClose(n, el); break;
      case 'toast': await runToast(act, n, el); break;
      case 'variant': variant(n, el); break;
      default: break;
    }
  }
}
// 导航栏「返回」在 Alt 入口（从「我的」进档案 / 从历史托管进日报）时收回到来源
const backBtnOverride = (n) => n.n === 'Back' && cur && cur.ctx && cur.ctx.back;
function ownerScr(el) { const r = el.closest('.screen'); if (!r) return null; const id = r.dataset.sid; return overlays.find(o => o.el === r) || cache.get(id) || null; }

/* 开关 / 选择：原地替换成另一个变体；同组单选 */
function variant(n, el) {
  if (!n.alt) return;
  const scr = ownerScr(el); if (!scr) return;
  const parentEl = el.parentElement, par = parentEl && parentEl.__n;
  const isOn = /State=On|On=true|Checked=true/.test(n.vp || '');
  const lab = textOf(n);
  const sib = par && par.c ? par.c.filter(c => c.mc === n.mc && textOf(c) !== '已绝育') : [];
  const onCount = sib.filter(c => /State=On/.test(c.vp || '')).length;
  const multi = n.mc === 'TaskTile' || n.mc === 'Toggle' || n.mc === 'CheckItem' || lab === '已绝育' || sib.length < 2 || (onCount > 1 && !sib.some(c => textOf(c) === '全部'));
  if (!multi && isOn) return; // 单选组里已选中的再点不取消
  swapVariant(scr, n, el);
  if (!multi && par && par.c) {
    par.c.forEach(c => {
      if (c === n || c.mc !== n.mc || c.i === n.i) return;
      const ce = scr.map.get(c.i); if (!ce) return;
      const cn = ce.__n; if (/State=On|On=true|Checked=true/.test(cn.vp || '') && textOf(cn) !== '已绝育') swapVariant(scr, cn, ce);
    });
  }
  applyFilters(scr);
  save();
}
function swapVariant(scr, n, el) {
  const alt = n.alt; if (!alt) return;
  const nn = Object.assign(clone(alt), { a: n.a || alt.a });
  nn.alt = Object.assign(clone(n), { alt: undefined });
  const par = el.parentElement.__n;
  const ne = render(nn, par, scr, false);
  // 只保留在父级里的位置，不把旧变体的 justify/背景带到新变体上（否则开关的圆点会停在错误的一侧）
  ['position', 'left', 'top', 'right', 'bottom'].forEach(k => { if (el.style[k]) ne.style[k] = el.style[k]; });
  el.replaceWith(ne);
  if (par && par.c) { const i = par.c.indexOf(n); if (i >= 0) par.c[i] = nn; }
  if (n.i && !String(n.i).startsWith('new') && M[scr.id] && M[scr.id].kind === 'screen') { if (ST.v[n.i]) delete ST.v[n.i]; else ST.v[n.i] = 1; }
  if (scr.node && !scr.ov) {/* cache keeps DOM */}
  // 让缓存里其它屏幕下次重建时一致
  invalidateOthers(n.i);
  if (document.activeElement === document.body) ne.focus({ preventScroll: true });
}
const SAME_NODE_SCREENS = {};
function invalidateOthers() {}

/* ---------------- 弹层增强：真实输入 / 选项 / 日期 ---------------- */
function formFieldOf(src) {
  if (!src || !src.node) return null;
  const n = src.node, T = texts(n);
  if (n.mc === 'FormField' && T.length >= 2) return { label: T[0], value: T[1], el: src.el, scr: src.scr };
  if (n.mc === 'ListRow' && T.length >= 2) return { label: T[0], value: T[1], el: src.el, scr: src.scr };
  if ((n.n === 'Input' || /Input/.test(n.n)) && T.length) return { label: null, value: T[0], el: src.el, scr: src.scr };
  return null;
}
function setText(scr, tn, val) {
  ST.txt[tn.i] = val; save();
  const e = scr && scr.map.get(tn.i);
  if (e) { e.textContent = val; if (tn.ar === 'WIDTH_AND_HEIGHT') { e.style.width = 'auto'; e.style.minWidth = ''; } e.style.color = ''; }
}
function enhanceOverlay(s) {
  const name = M[s.id].n, ff = formFieldOf(s.src);
  const node = n => [...s.map.values()].find(x => x.__n && x.__n.n === n);
  if (name === 'Sheet/文本输入') {
    const box = node('Input'), caret = node('Caret');
    const title = [...s.map.values()].find(x => x.__n && x.__n.t === 'TEXT' && x.__n.ch === '编辑内容');
    if (ff && ff.label && title) title.textContent = (ST.txt[ff.label.i] ?? ff.label.ch).replace(/（选填）/, '');
    if (box) {
      const tEl = [...box.children].find(x => x.__n && x.__n.t === 'TEXT');
      const inp = document.createElement('input');
      inp.type = 'text'; inp.className = 'real-input'; inp.maxLength = 40; inp.setAttribute('aria-label', title ? title.textContent : '输入内容');
      const v = ff ? (ST.txt[ff.value.i] ?? ff.value.ch) : (tEl ? tEl.textContent : '');
      inp.value = /^(输入|选择|例如|说说|15 位)/.test(v) ? '' : v; inp.placeholder = /^(输入|例如|说说|15 位)/.test(v) ? v : '';
      if (tEl) { inp.style.cssText = tEl.style.cssText; inp.style.width = (box.offsetWidth || 342) - 36 + 'px'; inp.style.left = tEl.style.left; tEl.replaceWith(inp); }
      if (caret) caret.style.display = 'none';
      s.input = inp;
      setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, DUR(300) + 20);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const ok = node('ConfirmBtn'); ok && ok.click(); } });
    }
  }
  if (name === 'Sheet/选项选择' && ff) {
    const curV = ST.txt[ff.value.i] ?? ff.value.ch;
    s.map.forEach(el => { const n = el.__n; if (n && /^Opt\//.test(n.n)) { const chk = [...el.querySelectorAll('.n')].find(x => x.__n && x.__n.mc === 'icon/check'); if (chk) chk.style.visibility = n.n.slice(4) === curV ? '' : 'hidden'; } });
  }
  if (name === 'Sheet/日期选择') {
    s.map.forEach(el => { const n = el.__n; if (n && n.n === 'Wheel') wheel(el); });
  }
}
function wheel(col) {
  const items = [...col.children].filter(x => x.__n && x.__n.t === 'TEXT');
  if (items.length !== 5) return;
  const vals = items.map(x => x.textContent);
  const fmt = items.map(x => ({ css: x.style.cssText }));
  const shift = d => {
    const num = parseInt(vals[2], 10), suf = vals[2].replace(/^\d+/, '');
    let nv = num + d;
    if (suf === '月') nv = ((nv - 1 + 12) % 12) + 1; else if (suf === '日') nv = ((nv - 1 + 31) % 31) + 1;
    for (let i = 0; i < 5; i++) {
      let v = nv + i - 2; if (suf === '月') v = ((v - 1 + 120) % 12) + 1; else if (suf === '日') v = ((v - 1 + 310) % 31) + 1;
      vals[i] = v + suf; items[i].textContent = vals[i];
    }
  };
  items.forEach((it, i) => { if (i === 2) return; it.classList.add('hit'); it.__wheel = () => shift(i - 2); });
  col.__val = () => vals[2];
  col.addEventListener('wheel', e => { e.preventDefault(); shift(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  let y0 = null; col.addEventListener('pointerdown', e => { y0 = e.clientY; }); col.addEventListener('pointerup', e => { if (y0 != null && Math.abs(e.clientY - y0) > 14) shift(e.clientY < y0 ? 1 : -1); y0 = null; });
}
async function onClose(n, el) {
  const top = overlays[overlays.length - 1];
  if (top) {
    const name = M[top.id].n, ff = formFieldOf(top.src);
    const txt = textOf(n);
    if (name === 'Sheet/文本输入' && n.n === 'ConfirmBtn' && ff && top.input) {
      const v = top.input.value.trim(); if (v) setText(ff.scr, ff.value, v);
    }
    if (name === 'Sheet/选项选择' && /^Opt\//.test(n.n) && ff && !/自定义/.test(n.n)) setText(ff.scr, ff.value, n.n.slice(4));
    if (name === 'Sheet/日期选择' && n.n === 'ConfirmBtn' && ff) {
      const w = [...top.map.values()].filter(x => x.__n && x.__n.n === 'Wheel').map(x => x.__val ? x.__val() : '');
      if (w.length === 3) { const lab = textOf(ff.label ? { t: 'TEXT', ch: ff.label.ch, i: ff.label.i } : n); const old = ST.txt[ff.value.i] ?? ff.value.ch; setText(ff.scr, ff.value, /\d+月\d+日$/.test(old) && !/年/.test(old) ? `${w[1]}${w[2]}` : `${w[0]}年${w[1]}${w[2]}`); }
    }
    if (name === 'Sheet/推迟提醒' && /^Opt|Opt\//.test(n.n)) {/* 原型里推迟选项直接关闭 */}
    return closeOverlay();
  }
}

/* ---------------- 真实状态：保存 / 删除 / 绑定详情 ---------------- */
const TODAY = '2026.12.05';
function fieldVal(scr, label) {
  let v = null; scr.map.forEach(el => { const n = el.__n; if (n && n.mc === 'FormField') { const T = texts(n); if (T[0] && T[0].ch.startsWith(label)) v = ST.txt[T[1].i] ?? T[1].ch; } }); return v;
}
const cnDate = s => { const m = String(s || '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/); return m ? `${m[1]}.${m[2].padStart(2, '0')}.${m[3].padStart(2, '0')}` : TODAY; };
function selectedTile(scr) {
  let lab = null; scr.map.forEach(el => { const n = el.__n; if (n && n.mc === 'TypeTile' && /State=On/.test(n.vp || '') && el.isConnected) lab = textOf(n); }); return lab;
}
function sideEffect(name, srcNode) {
  if (name === 'Toast/记录已保存' && cur && cur.id === '54:436') {
    const type = selectedTile(cur) || '疫苗';
    const nm = fieldVal(cur, '疫苗名称') || fieldVal(cur, '名称');
    const date = cnDate(fieldVal(cur, '接种日期') || fieldVal(cur, '日期'));
    const org = fieldVal(cur, '接种机构') || '在家记录';
    const title = type === '疫苗' ? (nm || '疫苗') : type === '体重' ? '体重记录' : type === '驱虫' ? (nm && !/疫苗/.test(nm) ? nm : '驱虫') : (nm && !/疫苗/.test(nm) ? nm : '病历');
    const r = { id: ST.seq++, pet: ST.pet, title, meta: org, date, type };
    (ST.recs[ST.pet] = ST.recs[ST.pet] || []).unshift(r);
    save(); invalidate('54:300', '84:6281', '54:148', '84:6080');
  }
  if (name === 'Toast/记录已删除' && cur && cur.id === '83:5146' && cur.rec) {
    const r = cur.rec;
    if (r.newId) { ['豆包', '年糕'].forEach(p => { ST.recs[p] = (ST.recs[p] || []).filter(x => x.id !== r.newId); }); }
    else ['54:300', '84:6281', '54:148', '84:6080'].forEach(id => { ST.del[id + '|' + r.key] = 1; });
    save(); invalidate('54:300', '84:6281', '54:148', '84:6080');
  }
  if (name === 'Toast/提醒已保存') {
    const top = overlays[overlays.length - 1];
    if (top && top.id === '54:705') {
      let type = '驱虫', pet = ST.pet, date = '2026年12月8日', rep = '每 3 个月';
      top.map.forEach(el => { const n = el.__n; if (!n) return; if (n.mc === 'TypeTile' && /State=On/.test(n.vp || '')) type = textOf(n); if (n.mc === 'Chip' && /State=On/.test(n.vp || '') && /豆包|年糕/.test(textOf(n))) pet = textOf(n); if (n.mc === 'FormField') { const T = texts(n); const v = ST.txt[T[1] && T[1].i] ?? (T[1] && T[1].ch); if (/到期/.test(T[0].ch)) date = v; if (/重复/.test(T[0].ch)) rep = v; } });
      const m = String(date).match(/(\d+)月(\d+)日/);
      const d = m ? new Date(2026 + (/2027/.test(date) ? 1 : 0), +m[1] - 1, +m[2]) : new Date(2026, 11, 8);
      const days = Math.round((d - new Date(2026, 11, 5)) / 864e5);
      const rel = days <= 0 ? '今天' : days === 1 ? '明天' : days === 2 ? '后天' : days < 31 ? days + '天后' : Math.round(days / 30) + '个月后';
      ST.rems.unshift({ id: ST.seq++, type, title: type, pet, rep: rep.replace(/\s+/g, ''), rel, date: m ? `${+m[1]}月${+m[2]}日` : '12月8日' });
      save(); invalidate('54:530');
      // 当前就在提醒页：重建
      if (cur && cur.id === '54:530') { const old = cur; cache.delete('54:530'); const s = getScr('54:530'); s.el.classList.add('on'); old.el.replaceWith(s.el); cur = s; }
    }
  }
  if (name === 'Toast/提醒已删除' && cur && cur.id === '83:5235' && cur.rem) {
    const r = cur.rem; if (r.newId) ST.rems = ST.rems.filter(x => x.id !== r.newId); else ST.remDel[r.key] = 1;
    save(); invalidate('54:530');
  }
  if (name === 'Toast/已清除缓存') { // 「隐私与数据 → 清除缓存」顺便把演示数据恢复成原样
    ST = fresh(); save(); setTimeout(() => { [...cache.keys()].forEach(id => invalidate(id)); }, 0);
  }
}
function recFromNode(n) {
  const T = texts(n).map(t => ST.txt[t.i] ?? t.ch);
  return { title: T[0] || '', meta: T[1] || '', date: T[2] || '', key: recKey(n), newId: n.__rec || null };
}
function remFromNode(n) {
  const T = texts(n).map(t => ST.txt[t.i] ?? t.ch);
  return { title: T[0] || '', sub: T[1] || '', rel: T[2] || '', date: T[3] || '', key: recKey(n), newId: n.__rem || null, icon: (findN(n, x => x.mc && /^icon\//.test(x.mc)) || {}).svg };
}
const catOf = t => /疫苗|联/.test(t) ? '疫苗' : /驱虫/.test(t) ? '驱虫' : /体重/.test(t) ? '体重' : /洗澡/.test(t) ? '洗澡' : /换粮/.test(t) ? '换粮' : '病历';
const dotDateCN = s => { const m = String(s).match(/(\d{4})\.(\d{2})\.(\d{2})/); return m ? `${m[1]}年${+m[2]}月${+m[3]}日` : s; };
function setEl(scr, pred, val) { for (const el of scr.map.values()) { const n = el.__n; if (n && pred(n)) { el.textContent = val; return el; } } return null; }
function bindRecord(scr, r) {
  scr.rec = r;
  const pet = ST.pet, cat = catOf(r.title);
  const node = scr.node;
  const hero = findN(node, x => x.n === 'Hero'); if (!hero) return;
  const T = texts(hero);
  const put = (tn, v) => { const e = scr.map.get(tn.i); if (e) e.textContent = v; };
  if (T[0]) put(T[0], cat);
  if (T[1]) put(T[1], r.title);
  const verb = cat === '疫苗' ? '接种' : cat === '驱虫' ? '用药' : cat === '体重' ? '称重' : '记录';
  if (T[2]) put(T[2], `${pet} · ${dotDateCN(r.date)} ${verb}`);
  const info = findN(node, x => x.n === 'InfoCard');
  const meta = r.meta.replace(/^(豆包|年糕) · /, '');
  const next = (meta.match(/下次 ([\d.]+)/) || [])[1];
  const rows = {
    疫苗: [['接种机构', meta.split(' · ')[0] || '示例宠物医院'], ['疫苗批号', '示例批号 A-0000'], ['接种部位', '颈背部皮下'], ['下次接种', next || '—'], ['经手医生', '示例医生']],
    驱虫: [['使用药品', meta.split(' · ')[0] || '示例药品'], ['用法', /体外/.test(r.title) ? '滴剂 · 颈背部' : '口服 · 随餐'], ['剂量', pet === '年糕' ? '按 4 kg 体重' : '按 10 kg 体重'], ['下次驱虫', next || '—'], ['记录人', '文财']],
    体重: [['体重', (r.title.match(/[\d.]+ ?kg/) || [''])[0] || '—'], ['测量方式', meta.split(' · ')[0] || '在家称重'], ['较上次', pet === '年糕' ? '+0.1 kg' : '+0.2 kg'], ['体型评估', '标准'], ['记录人', '文财']],
    病历: [['就诊机构', meta.split(' · ')[0] || '示例宠物医院'], ['类型', '门诊'], ['结果', '正常'], ['复诊', next || '—'], ['记录人', '文财']]
  }[cat] || null;
  if (info && rows) info.c.forEach((row, i) => { const t = texts(row); if (rows[i] && t.length >= 2) { put(t[0], rows[i][0]); put(t[1], rows[i][1]); } });
  // 宠物名：豆包 → 当前宠物
  if (pet !== '豆包') scr.map.forEach(el => { const n = el.__n; if (n && n.t === 'TEXT' && /豆包/.test(el.textContent)) el.textContent = el.textContent.replace(/豆包/g, pet); });
}
function bindReminder(scr, r) {
  scr.rem = r;
  const hero = findN(scr.node, x => x.n === 'Hero'); if (!hero) return;
  const T = texts(hero); const put = (tn, v) => { const e = scr.map.get(tn.i); if (e) e.textContent = v; };
  if (T[0]) put(T[0], r.title);
  if (T[1]) put(T[1], r.sub.replace(/每年$/, '每年一次'));
  const badge = findN(hero, x => x.n === 'Badge'); const bt = badge && texts(badge)[0];
  if (bt) put(bt, r.rel);
  const dateT = T[T.length - 1];
  if (dateT && dateT !== bt) put(dateT, (/年/.test(r.date) ? r.date : '2026年' + r.date) + ' 09:00');
  const ic = findN(hero, x => x.mc && /^icon\//.test(x.mc));
  if (ic && r.icon) { const e = scr.map.get(ic.i); if (e) { e.innerHTML = V[r.icon]; const s = e.firstElementChild; if (s) s.style.cssText = 'position:absolute;left:0;top:0'; } }
  const grp = findN(scr.node, x => x.n === 'Group');
  if (grp) { const rows = grp.c; const t0 = texts(rows[0]); if (t0[1]) put(t0[1], r.date.replace(/^\d{4}年/, '')); const t1 = texts(rows[1]); if (t1[1]) put(t1[1], (r.sub.split(' · ')[1] || '每年')); }
}

/* ---------------- input ---------------- */
APP.addEventListener('click', e => {
  const w = e.target.closest('.hit');
  if (!w || !APP.contains(w)) return;
  if (w.__wheel) { w.__wheel(); return; }
  const n = w.__n; if (!n || !n.a) return;
  if (busy && !n.a.some(a => a.k === 'variant')) return;
  e.preventDefault();
  if (backBtnOverride(n)) { nav(cur.ctx.back, null, null); return; }
  run(n, w);
});
APP.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hit')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Escape' && overlays.length) closeOverlay();
});
window.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'pet:reset') reset(); });
function reset() { ST = fresh(); save(); closeAllOverlays(); hideToast(true); [...cache.values()].forEach(s => s.el.remove()); cache.clear(); hist.length = 0; cur = null; go(P.start); }

/* ---------------- boot ---------------- */
const startId = qs.get('s') && S[qs.get('s')] ? qs.get('s') : (ST.pet === '年糕' ? '84:6080' : P.start);
go(startId);
/* 启动屏（白底）：B「叠卡档案」图标 + 字标 + 副标题；样机整屏进入视野后约 2 秒或点一下进首页（嵌在作品页里时，不会在没人看到的时候先跑完）。直接带 ?s= 打开某页时不显示。 */
(() => {
  if (qs.get('s') || qs.has('nosplash')) return;
  const sp = document.createElement('div'); sp.id = 'splash'; sp.setAttribute('role', 'button'); sp.tabIndex = 0; sp.setAttribute('aria-label', '宠物档案 启动屏，点按进入');
  sp.innerHTML = `<i class="sp-d sp-sun"></i><i class="sp-d sp-dot"></i><i class="sp-d sp-blk"></i><i class="sp-d sp-moon"></i>
    <div class="sp-c"><span class="sp-ic">${P.V.logoB104 || ''}</span><span class="sp-wm">${P.V.wordmarkB || '宠物档案'}</span><span class="sp-sub">疫苗、提醒、托管，一个 App 搞定</span></div>
    <span class="sp-v">v1.0 示例</span>`;
  APP.appendChild(sp);
  window.parent !== window && window.parent.postMessage({ type: 'pet:screen', id: 'splash', name: '00 启动屏' }, '*');
  let done = false, tm = null, io = null;
  const leave = () => {
    if (done) return; done = true; clearTimeout(tm); io && io.disconnect();
    const end = () => { sp.remove(); window.parent !== window && cur && window.parent.postMessage({ type: 'pet:screen', id: cur.id, name: M[cur.id].n }, '*'); };
    if (REDUCE) return end();
    sp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.then(end, end);
  };
  sp.addEventListener('click', leave);
  sp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); leave(); } });
  if (qs.has('splash')) return; // 截图用：停在启动屏
  // 原型嵌在作品页下方时，等样机真的出现在屏幕上再开始计时，免得还没看到就跳过
  const arm = () => { if (!tm && !done) tm = setTimeout(leave, 2000); };
  io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) arm(); }, { threshold: .85 }) : null;
  if (io) io.observe(APP); else arm();
  window.PETAPP_SPLASH = { leave };
})();
window.PETAPP = { go: (id, o) => go(id, o || {}), open: id => openOverlay(id), toast, reset, state: () => ST, cur: () => cur && cur.id, overlays: () => overlays.map(o => o.id), hist, M, S, cache };
})();
