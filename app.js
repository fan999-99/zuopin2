/* 作品集2 · FAN 樊文财 */
(() => {
const boot = (WORKS) => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAT = { poster: '海报', illust: '插画', ecom: 'AI电商产品', interactive: '网页', book: '书籍' };
const DOT = { poster: '#FF5B2E', illust: '#FFD23F', ecom: '#FF9EC7', interactive: '#5ED6B0', book: '#B8A0FF' };
const isBook = p => p.type === '书籍';
const isMock = im => ((im && im.cap) || '').trim() === '样机'; // 后台把画面说明填成「样机」的图：不上首页作品墙；海报 / 插画作品页放进「样机展示」，书籍作品页只显示封面 + 样机
const pics = p => { const L = p.imgs || []; return isBook(p) ? L.slice(0, 1).concat(L.filter((im, i) => i > 0 && isMock(im))) : L; }; // 本作品页 / 灯箱里显示的画面；书籍内页不显示（仍留在后台，下载文档不受影响）
const nPic = p => pics(p).filter(im => !isMock(im)).length; // 「×N」「画面 N 张」不把样机算进去
const catOf = p => isBook(p) ? '书籍' : (CAT[p.f] || '');
const filterOf = p => isBook(p) ? 'book' : p.f;
/* 静态作品：不走后台。hidden: true 的不进作品页墙、首页作品墙、筛选 / 计数、作品索引和任何「下一件」，只能用直链 #work-<id> 打开（这个隐藏机制保留给以后用）。 */
const STATIC = [
  { id: 'pet-archive', t: '宠物档案', type: '小程序 UI', year: '2025', f: 'interactive', phone: 'interactive/pet-archive/index.html?v=r50&h=848', tags: ['小程序', 'UI', '交互原型'], cut: false,
    cover: { url: 'img/w/pet-archive-icon.webp?v=r49', thumb: 'img/t/pet-archive-icon.webp?v=r49', w: 1600, h: 1200 }, // 作品页卡片 / 悬浮预览用 B 图标封面（4:3，透明底，直接落在站点蓝上）
    imgs: [['pet-archive-desk', 2400, 1500, '桌面预览'], ['pet-archive-flow', 2240, 2424, '页面与跳转'], ['pet-archive-screens', 2400, 1693, '12 个主页面'], ['pet-archive-overlays', 2400, 873, '弹层、对话框与提示'], ['pet-archive-subpages', 2400, 873, '详情与子页'], ['pet-archive-decisions', 2400, 1768, '设计决策']].map(([k, w, h, cap]) => ({ url: `img/w/${k}.webp?v=r49`, thumb: `img/t/${k}.webp?v=r49`, w, h, cap })), // 第 1 张是桌面预览（B 图标 + 三屏），放在手机样机下面；作品页卡片封面用单独的 cover（B 图标）；r47 起整套画面换成纯白底
    desc: "微信小程序 · 宠物健康档案 + 提醒 + 上门托管（概念设计）\n\n## 问题\n**用户是谁**：家里养着一两只猫狗、平时自己照顾，出门几天就要托朋友或喂养师上门的人。\n\n**遇到的问题**：疫苗本、驱虫日期、体重和病历散在纸本、相册和聊天记录里，常常到期了才想起来；出门托管时，主人只能在微信里等喂养师发照片，不知道今天喂没喂、铲没铲。\n\n所以我把「记下来」「到点提醒」「出门有人照看」放进同一个小程序，并且让每只宠物各有一套数据。\n\n## 思路\n- **一只宠物一张卡**：首页最上面是当前宠物的大卡（年龄 / 体重 / 疫苗），点开就是完整档案；顶部「豆包 / 年糕」一点就切换，下面的提醒和记录跟着换。\n- **提醒排在记录前面**：首页第二块就是「近期提醒」，按到期远近排；提醒页每一行都能直接开关推送，锁屏上收到的样子也单独做了一页。\n- **托管就是一条链接**：主人选好宠物、日期、上门频次和打卡项，生成链接发给喂养师；喂养师打开链接就能逐项打卡、上传照片；主人这边看到实时进度，结束后看 AI 托管日报。\n\n## 方案\n### 页面与跳转\n4 个 Tab：档案 / 提醒 / 托管 / 我的。从卡片进入详情时，页面从点到的卡片展开，返回时收回到原来的位置；同级页面从右推入；选择类操作用底部弹层；删除、结束托管用对话框并保留「取消」。\n\n[图1]\n\n### 高保真界面\n12 个主页面。上面手机里的原型和这些画面是同一套数据画出来的。\n\n[图2]\n\n### 弹层、对话框与提示\n提示条 1.5 秒后自动消失，点任意位置立即收起，不挡住下一步操作；弹层点遮罩就能关。\n\n[图3]\n\n### 详情与子页\n记录详情、提醒详情、第二只宠物「年糕」的首页与档案，以及「我的」里的设置子页。\n\n[图4]\n\n## 交互与动效\n场景 | 做法 | 时长\n卡片 → 详情（10 处） | 从点到的卡片展开成整页，返回时收回原卡片 | 展开 400 ms 缓出；收回 350 ms 缓入缓出\n同级页面 | 从右侧推入，返回时反向退出 | 350 ms 缓出\nTab 切换 | 直接切换，不做过渡 | 0\n底部弹层 / 对话框 | 遮罩淡入、弹层上滑；点遮罩或「取消」关闭 | 打开 300 ms；关闭 240 ms\n提示条 | 从底部浮出，不拦截点击 | 1.5 秒自动消失\n系统开启「减少动态效果」 | 所有过渡改为直接切换 | —\n\n## 设计决策\n\n[图5]\n\n决策 | 为什么（可用性 / 层级 / 一致性） | 依据\n① 首页宠物卡是整块品牌蓝，也是首页最大的色块 | **层级**：第一眼先看到「这是谁的档案」，年龄、体重、疫苗三项放在卡片底部。 | 358×209，圆角 28，#2F5BFF\n② 每页只有一个主按钮，统一做成底部黑色通栏 | **一致性**：「添加记录」「保存提醒」「开始托管」都在同一位置。**可用性**：在拇指最容易点到的区域。 | 高 54，#16161D 底白字\n③ 黄色只给「出门托管」入口和选中状态 | **层级**：黄色一出现就是「可以点 / 已选中」，不会和普通卡片混在一起。 | #FFD23F\n④ 提醒开关直接放在列表行里 | **可用性**：不用进详情就能停掉某一条推送。 | 开关 48×28\n⑤ 筛选标签单选，「全部」在最前 | **可用性**：一次只看一类记录，随时一键回到全部。**一致性**：档案页和提醒页同一种标签。 | 标签高 34\n⑥ 每页底部都有「— 已经到底了 —」，并给 Tab 栏留出空间 | **可用性**：用户知道已经看完，最后一项不会被 Tab 栏挡住。 | Tab 栏高 84\n⑦ 中文用 Noto Sans SC，数字用 DM Sans | **层级**：天数、体重、日期这些数字更醒目，也更好对比。 | 字体随网站一起托管，不依赖外部字体服务" }
];
const CASE_FIG = { // 芬达 / Bose / 元素诀说明图：去掉图内「DECISION MAP / USER FLOW / …」小标题后的本地副本（不改后台 /uploads）
  'b127808c1a2af0849474da69302352f5': ['fanta-1', 1600, 766],
  '430ea6764c419e7c982eebc322c794fb': ['fanta-2', 1600, 1020],
  'd3c4b7d132ab2b25971145430345a72b': ['fanta-3', 1600, 725],
  'f7f646a35b1ba8b34207d22c42687845': ['fanta-4', 1600, 457],
  '684a5426bf9e0febbdbc30b330c5ad7e': ['fanta-5', 1600, 1147],
  '9d6ffbdc330cc6aeae2f6ddc6f3940a6': ['fanta-6', 1600, 454],
  '899d2054ba906dc3f25cc274cdb878cc': ['fanta-7', 1600, 1693],
  '041270330b1a8af068dd426b8a573876': ['fanta-8', 1600, 1085],
  '7e67a845d757f55f2ab24e41fae6c342': ['bose-1', 1600, 816],
  'c2bef79badfabe4934f6a56eba27a50b': ['bose-2', 1600, 752],
  'bebb61009e40f42daf97cf36c7e37a94': ['bose-3', 1600, 755],
  '8a4f20c8f19ab85d9157f8284aba53e0': ['bose-4', 1600, 461],
  '2e22386f825e0e088a56c950be62ff75': ['bose-5', 1600, 461],
  '94ccccbac63d7b5be162395b810d695a': ['bose-6', 1600, 1154],
  'd76e1f002bc5490e683e55d64a0fb981': ['bose-7', 1600, 2243],
  '46895f04011745f103e0d5e79d43d9d3': ['bose-8', 1600, 1358],
  '425b1082bb30d09c9fc8c35c960c92ad': ['yuansu-jue-1', 1600, 816],
  '7ad05719b8965342afdf3db604ff227b': ['yuansu-jue-2', 1600, 752],
  '8a2723362fa4b754b196c7f336bd2a14': ['yuansu-jue-3', 1600, 754],
  '3738ddf75f5aca4d31efb76ce92c15c6': ['yuansu-jue-4', 1600, 461],
  'f2114ce7e3703d96715e42374f743780': ['yuansu-jue-5', 1600, 461],
  'b442b3576fe63b6b8c0ebe1ce870f5fa': ['yuansu-jue-6', 1600, 616],
  'de1e61fb738fc01a35a3cd64cce5a0a6': ['yuansu-jue-7', 1600, 2222],
  '21be0fff2f02105759d20b40f60d05aa': ['yuansu-jue-8', 1600, 1357]
};
for (const p of WORKS) for (const im of (p.imgs || [])) {
  const m = String(im.url || '').match(/\/uploads\/([a-f0-9]+)\.webp$/);
  const f = m && CASE_FIG[m[1]]; if (!f) continue;
  im.url = 'img/w/case/' + f[0] + '.webp'; im.thumb = 'img/t/case/' + f[0] + '.webp'; im.w = f[1]; im.h = f[2];
}
const WORK_COVER = { // 作品页卡片封面：各站自己的 logo，4:3 透明底，直接落在站点蓝上；详情页仍用 imgs[0]
  fanta: 'fanta-logo',
  bose: 'bose-logo',
  'yuansu-jue': 'yuansu-jue-logo'
};
for (const p of WORKS) {
  const k = WORK_COVER[p.id];
  if (k) p.cover = { url: `img/w/${k}.webp?v=r49`, thumb: `img/t/${k}.webp?v=r49`, w: 1600, h: 1200 };
}
// 前台不展示「元素诀人物」（yuansu-people）：首页墙、作品页 / 筛选 / 计数、详情与直链都不出现。后台 /api/works 仍保留。不要误伤元素诀网站 yuansu-jue。
for (let i = WORKS.length - 1; i >= 0; i--) if (WORKS[i].id === 'yuansu-people') WORKS.splice(i, 1);
const HIDDEN = STATIC.filter(p => p.hidden);
const CORE = WORKS.filter(p => !p.hidden); // 后台公开作品；网站的「下一件」仍按这个顺序，避免静态作品插在末尾把芬达的下一件改掉
const W = CORE.concat(STATIC.filter(p => !p.hidden && !WORKS.some(w => w.id === p.id)));
const ALL = W.concat(WORKS.filter(p => p.hidden), HIDDEN.filter(h => !WORKS.some(w => w.id === h.id) && !W.some(w => w.id === h.id)));
const findWork = id => ALL.find(p => p.id === id);
/* 分类（作品索引）：网页 / 海报 / 插画 / 书籍。书籍按 type==='书籍' 单独成类（后台仍可挂在插画分区），不再用 AI 产品行 */
const CATS = [
  { k: 'web', en: 'Web', zh: '网页', f: 'interactive', filter: 'web' },
  { k: 'poster', en: 'Poster', zh: '海报', f: 'poster', filter: 'poster' },
  { k: 'illust', en: 'Illustration', zh: '插画', f: 'illust', filter: 'illust' },
  { k: 'book', en: 'Book', zh: '书籍', filter: 'book' }
];
const catWorks = c => {
  if (c.k === 'book') return W.filter(p => isBook(p) && p.imgs && p.imgs[0]);
  const L = W.filter(p => p.f === c.f && p.imgs && p.imgs[0] && !(c.k === 'illust' && isBook(p)));
  if (c.k !== 'web') return L;
  const ids = ['fanta', 'bose', 'yuansu-jue', 'pet-archive']; // 网页固定顺序：芬达 / Bose / 元素诀 / 宠物档案；其他网页作品接在后面
  const sites = ids.map(id => L.find(p => p.id === id)).filter(Boolean);
  const rest = L.filter(p => !ids.includes(p.id));
  const onlyTrio = rest.length === 0 && sites.length === ids.length;
  return onlyTrio || sites.length ? sites.concat(rest) : L;
};
let pendingFilter = null; // 从首页索引或旧的 #cat-* 进来时，作品页要预先选中的筛选
const WK = W.filter(p => p.f !== 'interactive' || p.phone); // 网站三件走 WEB；带手机样机的网页作品（宠物档案）跟非网站一起进作品页（不再按年份排）
const WK_Y = WK.slice(); // 详情页「下一件」跟作品页相同的稳定顺序（不再按年份排；r36 的由新到旧已按反馈关掉）
const imgBig = im => im.url, imgSmall = im => im.thumb || im.url;
const isVideo = p => !!p.video;

/* ---------- reveal ---------- */
let io;
function observe() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.view.on .rv:not(.seen)').forEach(el => io.observe(el));
}

/* ---------- FAN monoline mark (多股平行线，呼应 FAN 片尾) ---------- */
const PATHS = ['M8 46V15Q8 6 17 6H34', 'M8 25H30', 'M40 46L51 11Q54 3 57 11L68 46', 'M44 34H64', 'M78 46V13Q78 5 84 10L104 42Q110 49 110 40V6'];
/* 同一套单线字形：FAN / WEN / CAI（鼠标点击时循环切换） */
const WORD_PATHS = {
  FAN: PATHS,
  WEN: ['M5 6L12 44Q13 48 15 44L20 16L25 44Q27 48 28 44L35 6', 'M68 6H51Q42 6 42 15V37Q42 46 51 46H68', 'M42 26H64', PATHS[4]],
  CAI: ['M34 12Q29 6 21 6Q8 6 8 26Q8 46 21 46Q29 46 34 40', PATHS[2], PATHS[3], 'M80 6V46']
};
const CYCLE = ['FAN', 'WEN', 'CAI']; let cycleI = 0;
const SPEC = ['#FFFFFF', '#FFD23F', '#FF5B2E', '#FF9EC7', '#5ED6B0'];
const SPEC_L = ['#2B30C8', '#FF5B2E', '#F5A400', '#E2508E', '#1E9E78'];
function fanSVG(cols, sw, off, label, word) {
  const P = WORD_PATHS[word || 'FAN'];
  const g = cols.map((c, i) => { const o = (i - (cols.length - 1) / 2) * off; return `<g transform="translate(${o.toFixed(2)} ${(-o).toFixed(2)})" stroke="${c}">${P.map(d => `<path d="${d}"/>`).join('')}</g>`; }).join('');
  return `<svg viewBox="-6 -6 128 64" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label || 'FAN'}">${g}</svg>`;
}
const MARKS = {
  logo: () => fanSVG(SPEC.slice(0, 3), 3.2, 2.9),
  card: () => fanSVG(SPEC_L, 1.7, 2.1),
  foot: () => fanSVG(SPEC, 1.25, 1.55)
};
function paintMarks() {
  const light = document.body.classList.contains('light');
  $$('[data-mark]').forEach(el => {
    let k = el.dataset.mark;
    if (light && k === 'foot') { el.innerHTML = fanSVG(SPEC_L, 1.25, 1.55); return; }
    el.innerHTML = MARKS[k]();
  });
}

/* ---------- router ---------- */
const views = { home: 'v-home', work: 'v-work', about: 'v-about' };
let curView = '';
function route() {
  const h = (location.hash || '#home').slice(1);
  if (h === 'web') { pendingFilter = 'web'; location.replace('#work'); return; } // 旧「网页」页书签：去作品页并选中「网页」
  if (h.startsWith('cat-')) { // 旧分类页书签：去作品页并选中对应筛选
    const k = h.slice(4), c = CATS.find(x => x.k === k);
    if (c && c.href) { location.replace(c.href); return; }
    if (c && c.filter) { pendingFilter = c.filter; location.replace('#work'); return; }
  }
  let v = 'home', pid = null;
  if (views[h]) v = h; else if (h.startsWith('work-')) { pid = h.slice(5); v = findWork(pid) ? 'project' : 'work'; }
  $$('.view').forEach(x => x.classList.remove('on'));
  if (v !== 'project' || pid !== 'pet-archive') phoneClear();
  if (v === 'project') renderProject(pid);
  $(v === 'project' ? '#v-project' : '#' + views[v]).classList.add('on');
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (v === 'project' ? 'work' : v)));
  document.body.classList.toggle('light', v === 'project');
  $('meta[name=theme-color]').content = v === 'project' ? '#FFFFFF' : '#2B30C8';
  paintMarks();
  document.title = v === 'project' ? findWork(pid).t + ' — FAN 樊文财' : ({ home: 'FAN 樊文财 — 作品集', work: '作品 — FAN 樊文财', about: '关于 — FAN 樊文财' })[v];
  if (curView !== h) scrollTo(0, 0);
  if (v === 'work' && pendingFilter) { const f = pendingFilter; pendingFilter = null; setWorkFilter(f); }
  if (v === 'home') { if (curView !== h || !gate.isOpen()) gate.lock(); } else gate.unlockForOtherView();
  curView = h; field.active = v === 'home' && !gate.isOpen();
  closeLB(); observe();
  if (v !== 'work') $$('#webList video').forEach(x => x.pause());
  if (typeof lanyard !== 'undefined') { if (v === 'about') requestAnimationFrame(() => lanyard.drop()); else lanyard.stop(); }
  const cr = $('#cur'); if (cr) cr.classList.remove('c-link', 'off');
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  if (e.button && e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest('a[data-filter]');
  if (!a) return;
  pendingFilter = a.dataset.filter;
  if ((location.hash || '') === '#work') { setWorkFilter(pendingFilter); pendingFilter = null; }
}, true);

/* ---------- 首页封面锁定：点「看作品」才进入，进入后封面收起，回首页（导航 / logo）再锁上 ---------- */
const gate = (() => {
  const de = document.documentElement; let opened = false, t = null;
  const isGated = () => de.classList.contains('gated');
  function lock() { opened = false; clearTimeout(t); $('#hero').classList.remove('gone'); de.classList.add('gated'); if (typeof field !== 'undefined') { field.active = true; if (field.play) field.play(); } scrollTo(0, 0); }
  function unlockForOtherView() { de.classList.remove('gated'); }
  function open() {
    if (opened) return; opened = true; de.classList.remove('gated');
    const hero = $('#hero'), target = $('#indexSec').getBoundingClientRect().top + scrollY - 10;
    const collapse = () => { if (!opened) return; const hh = hero.offsetHeight; hero.classList.add('gone'); field.active = false; scrollTo(0, Math.max(0, scrollY - hh)); };
    if (REDUCE) { scrollTo(0, target); collapse(); return; }
    scrollTo({ top: target, behavior: 'smooth' });
    let last = -1, still = 0; const t0 = performance.now();
    const watch = () => { if (!opened) return; const y = scrollY; still = Math.abs(y - last) < .5 ? still + 1 : 0; last = y;
      if ((still > 4 && Math.abs(y - target) < 4) || performance.now() - t0 > 1400) collapse(); else requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
  }
  const block = e => { if (isGated() && e.cancelable) e.preventDefault(); };
  addEventListener('wheel', block, { passive: false });
  addEventListener('touchmove', block, { passive: false });
  addEventListener('keydown', e => {
    if (!isGated()) return;
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar'].includes(e.key)) { if ((e.key === ' ' || e.key === 'Spacebar') && e.target.closest && e.target.closest('button,a,input,textarea,[role=button]')) return; e.preventDefault(); }
  });
  // 已经在首页时再点「首页」/ logo：回到锁住的封面
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href="#home"]'); if (!a) return; if ((location.hash || '#home') === '#home') { e.preventDefault(); lock(); } });
  return { lock, open, unlockForOtherView, isOpen: () => opened };
})();

/* ---------- header bg on scroll ---------- */
const hdr = $('.hdr'); const onScroll = () => hdr.classList.toggle('solid', scrollY > 40); addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- clock ---------- */
const clk = $('#clock b');
const tick = () => { try { clk.textContent = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' }).format(new Date()); } catch (e) {} };
tick(); setInterval(tick, 20000);

/* ---------- toast & copy ---------- */
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); }
async function copy(v, label) {
  let ok = false;
  try { await navigator.clipboard.writeText(v); ok = true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = v; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  toast(ok ? `已复制${label}：${v}` : `${label}：${v}`);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) { e.preventDefault(); copy(b.dataset.copy, b.dataset.label || ''); } });

/* ---------- HOME: index（悬停时作品名前冒出红点，见 CSS） ---------- */
const idx = $('#index');
CATS.forEach((c, i) => { // 分类：英文大字 + 中文 + 橙色件数；悬停变色 + 红点（见 CSS）
  const r = document.createElement('a'); r.className = 'crow'; r.href = c.href || '#work'; r.dataset.cur = 'view'; if (c.filter) r.dataset.filter = c.filter;
  r.setAttribute('aria-label', `${c.en} ${c.zh}，${catWorks(c).length} 件`);
  r.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t"><span class="en">${c.enH || esc(c.en)}<sup>(${catWorks(c).length})</sup></span><span class="zh">${esc(c.zh)}</span></span>`;
  idx.appendChild(r);
});

/* ---------- HOME: poster wall (masonry) ---------- */
const WALL = [];
WK.forEach(p => { if (!p.imgs || !p.imgs.length) return; if (!(p.f === 'poster' || p.f === 'illust' || isBook(p))) return; // 首页作品墙只要海报 / 插画 / 书籍；网页（芬达 / Bose / 元素诀 / 宠物档案等）和 AI 电商都不上墙
  (isBook(p) ? p.imgs.slice(0, 1) : p.imgs).forEach((im, j) => { if (isMock(im)) return; WALL.push({ p, im, j }); }); });
/* 作品墙额外画面：只放首页作品墙末尾（不进作品页、作品索引、详情页、网站），不走 /api/works，静态写在这里，GitHub Pages 也能用。标题 / 说明只用海报上印的字。 */
const WALL_EXTRA = [
  { k: 'wall-01-zeiss-nano-prime', w: 838, h: 1877, t: 'ZEISS Nano Prime', cap: '以光为笔 为电影而生' },
  { k: 'wall-02-zeiss-supreme-prime', w: 837, h: 1879, t: 'ZEISS Supreme Prime', cap: '以光为笔 为电影而生' },
  { k: 'wall-03-leica-m11', w: 880, h: 1788, t: 'Leica M11', cap: 'A legend. Reinvented.' },
  { k: 'wall-04-leica-see-the-world', w: 878, h: 1790, t: 'Leica', cap: 'See the world. Feel the moment.' },
  { k: 'wall-05-zeiss-np-promo', w: 1054, h: 1492, t: '蔡司NP', cap: '电影镜头活动促销套装' },
];
WALL_EXTRA.forEach(x => WALL.push({ p: { t: x.t, type: '' }, im: { url: `img/w/${x.k}.webp`, thumb: `img/t/${x.k}.webp`, w: x.w, h: x.h, cap: x.cap }, j: 0 }));
(() => {
  const g = $('#poGrid'); let nCols = 0;
  const lay = () => {
    const n = innerWidth <= 860 ? 2 : innerWidth <= 1180 ? 3 : 5; if (n === nCols) return; nCols = n;
    const cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'po-col'; return d; }); const hs = new Array(n).fill(0);
    // 分列：先按顺序填最矮的一列，再互换几张让各列底部尽量齐平
    const gap = parseFloat(getComputedStyle(g).columnGap) || (n === 2 ? 12 : 24), colW = Math.max(60, ((g.clientWidth || document.documentElement.clientWidth * .92) - gap * (n - 1)) / n), gr = gap / colW;
    const hh = WALL.map(({ im }) => im.h / im.w + gr), asg = [];
    WALL.forEach((_, i) => { const k = hs.indexOf(Math.min(...hs)); asg[i] = k; hs[k] += hh[i]; });
    const spread = () => { const m = hs.reduce((x, y) => x + y, 0) / n; return hs.reduce((x, y) => x + (y - m) * (y - m), 0); };
    for (let it = 0, better = true; better && it < 200; it++) {
      better = false;
      for (let i = 0; i < hh.length && !better; i++) for (let k = 0; k < n && !better; k++) { // 挪一张
        const a0 = asg[i]; if (k === a0) continue; const s0 = spread(); hs[a0] -= hh[i]; hs[k] += hh[i];
        if (spread() < s0 - 1e-3) { asg[i] = k; better = true; } else { hs[a0] += hh[i]; hs[k] -= hh[i]; } }
      for (let i = 0; i < hh.length && !better; i++) for (let j = i + 1; j < hh.length && !better; j++) { // 换两张
        const a0 = asg[i], b0 = asg[j]; if (a0 === b0) continue; const s0 = spread(), d = hh[i] - hh[j]; hs[a0] -= d; hs[b0] += d;
        if (spread() < s0 - 1e-3) { asg[i] = b0; asg[j] = a0; better = true; } else { hs[a0] += d; hs[b0] -= d; } }
    }
    WALL.forEach(({ p, im, j }, i) => {
      const k = asg[i];
      const a = document.createElement('a'); a.className = 'po rv'; a.href = '#'; a.dataset.i = i; a.dataset.cur = 'view'; 
      a.innerHTML = `<div class="po-im${p.cut ? ' cut' : ''}" style="aspect-ratio:${im.w}/${im.h}"><img${p.cut ? ' class="cut"' : ''} loading="lazy" decoding="async" src="${imgSmall(im)}" width="${im.w}" height="${im.h}" alt="${esc(p.t + (im.cap ? ' · ' + im.cap : ''))}"></div>`;
      if ($('#v-home').classList.contains('on')) a.classList.add('seen');
      cols[k].appendChild(a);
    });
    g.replaceChildren(...cols); observe();
  };
  lay(); addEventListener('resize', lay);
  g.addEventListener('click', e => { const a = e.target.closest('.po'); if (!a) return; e.preventDefault(); openLB(WALL.map(x => ({ src: x.im.url, t: x.p.t, cap: x.im.cap || x.p.type, cut: x.p.cut })), +a.dataset.i); });
})();

/* ---------- lightbox ---------- */
const lb = $('#lb'), lbImg = $('img', lb), lbCap = $('figcaption', lb); let lbList = [], lbI = 0;
function showLB() { const it = lbList[lbI]; lbImg.src = it.src; lbImg.classList.toggle('cut', !!it.cut); lbImg.alt = it.t; lbCap.innerHTML = `${esc(it.t)}<span>${esc(it.cap || '')} · ${lbI + 1} / ${lbList.length}</span>`; }
function openLB(list, i) { lbList = list; lbI = i; showLB(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); }
function closeLB() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); }
const step = d => { if (!lbList.length) return; lbI = (lbI + d + lbList.length) % lbList.length; showLB(); };
lb.addEventListener('click', e => { if (e.target.closest('.pv')) return step(-1); if (e.target.closest('.nx')) return step(1); if (e.target === lbImg) return step(1); closeLB(); });
addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
let tx0 = null; lb.addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { if (tx0 == null) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) { e.preventDefault(); step(dx < 0 ? 1 : -1); } tx0 = null; });

/* ---------- 网页作品：原来的三件网站作品，数据顺序是元素诀 / Bose / 芬达，页面上按芬达 / Bose / 元素诀排。一旦在后台调整过顺序或新加了网站作品，就改用后台排序。 ---------- */
const WEB = (() => {
  const interactive = W.filter(p => p.f === 'interactive' && !p.phone); // 网站三件；宠物档案是网页但不进这个列表
  const legacy = ['yuansu-jue', 'bose', 'fanta'];
  const untouched = interactive.length === legacy.length && interactive.every((p, i) => p.id === legacy[i]);
  return untouched ? ['fanta', 'bose', 'yuansu-jue'].map(id => interactive.find(p => p.id === id)) : interactive;
})();

/* ---------- WORK grid ---------- */
let setWorkFilter = () => {};
const LAYOUT = [[1, 5, 0], [7, 4, 120], [2, 4, 0], [8, 5, -60], [1, 4, 40], [6, 3, 160], [9, 4, 0], [2, 5, 0], [8, 4, 100], [1, 6, 0], [8, 5, 60], [2, 4, 0], [7, 6, 40]];
(() => {
  const g = $('#grid');
  /* 「全部」顺序：芬达 → Bose → 元素诀 → 宠物档案 连在一起排最前；其余保持 W 的相对顺序（关掉 r36 年份排序）。分类筛选只是显隐，不重排。 */
  const WEB_FIRST = ['fanta', 'bose', 'yuansu-jue', 'pet-archive'];
  const LIST = (() => {
    const all = W.filter(p => p.imgs && p.imgs[0]);
    const head = WEB_FIRST.map(id => all.find(p => p.id === id)).filter(Boolean);
    const rest = all.filter(p => !WEB_FIRST.includes(p.id));
    return head.concat(rest);
  })();
  $('#workCount').textContent = '(' + LIST.length + ')';
  LIST.forEach((p, i) => {
    const L = LAYOUT[i % LAYOUT.length], im = p.cover || p.imgs[0];
    const a = document.createElement('a'); a.className = 'card rv'; a.href = '#work-' + p.id; a.dataset.f = filterOf(p); a.dataset.cur = 'view';
    a.style.cssText = `--c0:${L[0]};--sp:${L[1]};--dy:${L[2]}px`;
    a.innerHTML = `<div class="ph${p.cut ? ' cut' : ''}${p.cover ? ' bare' : ''}" style="aspect-ratio:${im.w}/${im.h}"><img loading="lazy" decoding="async" src="${imgBig(im)}" width="${im.w}" height="${im.h}" alt="${esc(p.t)}">${isVideo(p) && !p.cover ? '<i class="play"></i>' : ''}${nPic(p) > 1 && !p.cover ? `<span class="cnt">×${nPic(p)}</span>` : ''}</div>
      <div class="cap"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(p.t)}</h3><span class="tg">${catOf(p)}</span></div><div class="sub">${esc(p.type)}${p.year ? ' · ' + p.year : ''}</div>`;
    g.appendChild(a);
  });
  const st = document.createElement('style');
  st.textContent = `@media (min-width:861px){.card{grid-column:var(--c0)/span var(--sp);margin-top:var(--dy)}}@media (max-width:860px){.card{grid-column:1/-1}.card[data-m="1"]{grid-column:3/-1}.card[data-m="2"]{grid-column:1/11}}.card.gone{display:none}`;
  document.head.appendChild(st);
  /* 筛选：件数跳动 + 不属于该分类的作品消失，留下的作品 FLIP 平滑上移（再点「全部」反过来） */
  const cards = $$('.card', g), cnt = $('#workCount');
  const relayout = () => { let j = 0; cards.forEach(c => { if (c.classList.contains('gone')) return; const L = LAYOUT[j % LAYOUT.length]; c.style.cssText = `--c0:${L[0]};--sp:${L[1]};--dy:${L[2]}px`; c.dataset.m = j % 3; j++; }); };
  relayout();
  let shown = LIST.length, tok = 0, cntAnim = null;
  const countTo = n => {
    const from = shown; shown = n; if (cntAnim) cntAnim.cancel();
    if (RM() || from === n) { cnt.textContent = '(' + n + ')'; return; }
    const t0 = performance.now(), D = 420;
    const tick = t => { const k = Math.min(1, (t - t0) / D); cnt.textContent = '(' + Math.round(from + (n - from) * (1 - Math.pow(1 - k, 3))) + ')'; if (k < 1 && shown === n) requestAnimationFrame(tick); else if (shown === n) cnt.textContent = '(' + n + ')'; };
    requestAnimationFrame(tick);
    cntAnim = cnt.animate([{ transform: 'none' }, { transform: 'translateY(-.55em) scale(1.35)', offset: .35 }, { transform: 'translateY(.08em) scale(.96)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  };
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* 左上角大标题跟着筛选走：全部 Work / 网页 Web / 海报 Poster / 插画 Illustration / 书籍 Book */
  const TITLES = { all: ['Work', '作品', 3.5], web: ['Web', '网页', 2.6], poster: ['Poster', '海报', 3.7], illust: ['Illustration', '插画', 8.2], book: ['Book', '书籍', 3.0] };
  const INTRO = { web: '品牌网站、互动 H5 和小程序原型。网站可以直接打开体验，也可以点进去看作品说明。' };
  const introEl = $('#workIntro'), introAll = introEl.textContent, enEl = $('#workEn'), zhEl = $('#workZh'), h1 = enEl.parentElement;
  const setTitle = (f, anim) => {
    const T = TITLES[f] || TITLES.all;
    enEl.textContent = T[0]; zhEl.textContent = T[1]; h1.style.setProperty('--rw', T[2]); introEl.textContent = INTRO[f] || introAll;
    if (!anim || RM()) return;
    const kf = [{ opacity: 0, transform: 'translateY(.22em) scale(.97)' }, { opacity: 1, transform: 'none' }], o = { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.2)' };
    enEl.animate(kf, o); zhEl.animate(kf, { ...o, delay: 80, fill: 'backwards' });
  };
  const wl = $('#webList');
  const applyFilter = async f => {
    const my = ++tok, match = c => f === 'all' || (f === 'web' ? c.dataset.f === 'interactive' : c.dataset.f === f);
    wl.classList.remove('on'); g.classList.remove('nogrid'); setTitle(f, true);
    countTo(cards.filter(match).length);
    const vis = cards.filter(c => !c.classList.contains('gone'));
    const first = new Map(vis.map(c => [c, c.getBoundingClientRect()]));
    cards.forEach(c => c.getAnimations().forEach(x => x.cancel()));
    const leaving = vis.filter(c => !match(c)), entering = cards.filter(c => c.classList.contains('gone') && match(c));
    if (RM()) { leaving.forEach(c => c.classList.add('gone')); entering.forEach(c => { c.classList.remove('gone'); c.classList.add('seen'); }); relayout(); return; }
    if (leaving.length) {
      const inView = leaving.filter(c => { const r = first.get(c); return r.bottom > 0 && r.top < innerHeight; });
      inView.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.82) translateY(14px)', filter: 'blur(2px)' }], { duration: 340, delay: Math.min(i, 5) * 45, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }));
      await wait(340 + Math.min(inView.length - 1, 5) * 45 + 20); if (my !== tok) return;
    }
    const stay = vis.filter(match), before = new Map(stay.map(c => [c, c.getBoundingClientRect()]));
    leaving.forEach(c => { c.classList.add('gone'); c.getAnimations().forEach(x => x.cancel()); });
    entering.forEach(c => { c.classList.remove('gone'); c.classList.add('seen'); });
    relayout();
    stay.forEach(c => { const a0 = before.get(c), b1 = c.getBoundingClientRect(), dx = a0.left - b1.left, dy = a0.top - b1.top; if (Math.abs(dx) + Math.abs(dy) < 1) return; c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 680, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    entering.forEach((c, i) => c.animate([{ opacity: 0, transform: 'scale(.82) translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 160 + Math.min(i, 6) * 55, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  };
  const selectFilter = f => {
    const b = $(`#filters button[data-f="${f}"]`); if (!b) return;
    if (b.classList.contains('on')) return;
    $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
    applyFilter(f);
  };
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
    selectFilter(b.dataset.f);
  });
  setWorkFilter = selectFilter;
})();


/* ---------- 案例长文：作品说明里用「## 标题」分节时，按「问题 / 思路 / 方案 / 结果」排版（没有 ## 的作品说明保持原样） ----------
   写法（在后台「作品说明」里写）：
   ## 问题            → 新的一节，左边自动编号 (01)(02)…
   ### 小标题         → 节内小标题
   [图3]              → 在这里插入第 3 张「画面」（后台上传顺序，封面不算），图注 = 画面说明
   - 条目             → 圆点列表
   名称 | 说明 | 理由  → 连续几行都带「 | 」就排成表格（第一行是表头）
   **粗体**、【待文财补充】（会显示成黄色待办标签） */
/* 详情/列表简介：只取第一个「## 」之前的短文，避免把案例长文原文露出来 */
const descIntro = p => {
  const d = String(p.desc || '').replace(/\r/g, '');
  const i = d.search(/^##\s+\S/m);
  return (i < 0 ? d : d.slice(0, i)).trim();
};
const caseInline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/【[^】]*待文财补充[^】]*】/g, m => `<span class="pending">${m}</span>`);
function caseHTML(p) {
  const src = String(p.desc || '').replace(/\r/g, '').split('\n'), secs = []; let cur = null, buf = [];
  const flush = () => { if (buf.length && cur) cur.blocks.push(buf); buf = []; };
  for (const ln of src) {
    if (/^##\s+/.test(ln) && !/^###/.test(ln)) { flush(); cur = { title: ln.replace(/^##\s+/, '').trim(), blocks: [] }; secs.push(cur); }
    else if (!cur) continue;
    else if (!ln.trim()) flush();
    else buf.push(ln);
  }
  flush();
  const fig = n => { const im = p.imgs && p.imgs[n]; return im ? `<figure class="cs-fig rv"><img loading="lazy" decoding="async" src="${imgBig(im)}" width="${im.w}" height="${im.h}" alt="${esc(p.t + ' · ' + (im.cap || ''))}" data-g="${n}" data-cur="view">${(im.cap || '').trim() && !isMock(im) && p.id !== 'pet-archive' ? `<figcaption>${esc(im.cap.trim())}</figcaption>` : ''}</figure>` : ''; }; // 说明里内嵌的样机图不显示「样机」字样（后台说明仍是「样机」，用来排除作品墙）；宠物档案页按反馈不显示图注，灯箱说明仍用 cap
  const block = L => {
    if (L.length === 1) {
      const m = L[0].match(/^\[图(\d+)\]$/); if (m) return fig(+m[1]);
      if (/^###\s+/.test(L[0])) return `<h4 class="rv">${caseInline(L[0].replace(/^###\s+/, ''))}</h4>`;
    }
    if (L.length > 1 && L.every(x => / \| /.test(x))) {
      const rows = L.filter(x => !/^[-| :]+$/.test(x)).map(x => x.split(' | ').map(c => c.trim()));
      const dec = rows[0] && rows[0][0] === '决策' && /为什么（可用性/.test(rows[0].join(''));
      if (dec) return `<div class="cs-tb cs-tb-dec rv"><table><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, k) => `<td${k === 0 ? ' class="k"' : ''}>${caseInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      return `<div class="cs-tb rv"><table><thead><tr>${rows[0].map(c => `<th>${caseInline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, k) => `<td${k === 0 ? ' class="k"' : ''} data-l="${esc(rows[0][k] || '')}">${caseInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    if (L.every(x => /^-\s+/.test(x))) return `<ul class="rv">${L.map(x => `<li>${caseInline(x.replace(/^-\s+/, ''))}</li>`).join('')}</ul>`;
    return L.map(x => /^\[图(\d+)\]$/.test(x) ? fig(+x.match(/\d+/)[0]) : /^###\s+/.test(x) ? `<h4 class="rv">${caseInline(x.replace(/^###\s+/, ''))}</h4>` : `<p class="rv">${caseInline(x)}</p>`).join('');
  };
  return secs.map((s, i) => `<section class="p-body cs"><div class="label rv"><b>(${String(i + 1).padStart(2, '0')})</b> ${esc(s.title)}</div><div class="cs-c">${s.blocks.map(block).join('')}</div></section>`).join('');
}
const isCase = p => (p.f === 'interactive' || p.phone) && /^##\s+\S/m.test(String(p.desc || ''));
const caseUsed = p => new Set([...String(p.desc || '').matchAll(/\[图(\d+)\]/g)].map(m => +m[1]));
/* ---------- PROJECT ---------- */
/* 可交互原型放进 iPhone 18 Pro 样机：屏幕 402×874（6.3 英寸，1206×2622 @460ppi），原型按 390 宽画、等比放大到屏幕宽；灵动岛和底部横条画在样机上 */
const phoneHTML = p => `<section class="p-hero ph-hero"><div class="iph-wrap"><div class="iph-box"><div class="iph" role="group" aria-label="iPhone 18 Pro 样机 · ${esc(p.t)} 可交互原型">
    <i class="iph-k iph-act"></i><i class="iph-k iph-vu"></i><i class="iph-k iph-vd"></i><i class="iph-k iph-side"></i><i class="iph-k iph-cam"></i>
    <div class="iph-scr"><iframe src="${esc(p.phone)}" title="${esc(p.t)} · 可交互原型" scrolling="no" allow="clipboard-write"></iframe><i class="iph-di"></i><i class="iph-hi"></i></div>
  </div></div></div></section>`;
let phoneCleanup = null, phoneFr = null, overIph = false;
function phoneClear() {
  if (phoneCleanup) { phoneCleanup(); phoneCleanup = null; }
  overIph = false; document.documentElement.classList.remove('iph-over');
  phoneFr = null;
}
function phoneInit(v) {
  phoneClear();
  const wrap = v.querySelector('.iph-wrap'); if (!wrap) return;
  const box = wrap.querySelector('.iph-box'), fr = wrap.querySelector('iframe'), hi = wrap.querySelector('.iph-hi');
  const fit = () => { const k = Math.min(1, (wrap.clientWidth - 8) / 434, (innerHeight * (innerWidth <= 860 ? .8 : .86)) / 906); box.style.setProperty('--k', Math.max(.4, k).toFixed(4)); };
  const hit = (x, y) => { const r = box.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  const setOver = on => {
    if (on === overIph) return;
    overIph = on;
    document.documentElement.classList.toggle('iph-over', on);
  };
  const onMove = e => { if (e.pointerType && e.pointerType !== 'mouse') return; setOver(hit(e.clientX, e.clientY)); };
  const onScroll = () => { /* 滚完样机移走了，但 iframe 里收不到 mousemove：用最后一次指针位置不够，只能按「若当前还标着在样机上，再测一次矩形」——离开样机后父页会再收到 pointermove。 */ };
  fit();
  addEventListener('resize', fit);
  document.addEventListener('pointermove', onMove, { passive: true });
  // 进入样机（含边框）立刻藏自定义光标；进 iframe 后父页收不到 mousemove，保持 iph-over。离开 iframe 回到页面时 pointermove 会按坐标关掉。
  box.addEventListener('pointerenter', () => setOver(true));
  box.addEventListener('pointerleave', e => { if (!hit(e.clientX, e.clientY)) setOver(false); });
  phoneFr = { fr, hi, box };
  phoneCleanup = () => {
    removeEventListener('resize', fit);
    document.removeEventListener('pointermove', onMove);
  };
}
addEventListener('message', e => { const P = phoneFr; if (P && e.source === P.fr.contentWindow && e.data && e.data.type === 'pet:screen') P.hi.classList.toggle('lt', e.data.id === '54:772'); }); // 锁屏推送页是深色底，横条改白
const GL = [[1, 12], [2, 6], [8, 5], [1, 5], [6, 6], [3, 8]];
function renderProject(id) {
  const p = findWork(id), i = W.indexOf(p), v = $('#v-project');
  // 下一件：海报 / 插画 / AI电商产品按作品页的年份顺序循环；网站作品保持原来的顺序；隐藏作品指向第一件网站作品，自己不进任何「下一件」
  const nx = p.hidden ? (catWorks(CATS[0])[0] || W[0]) : p.f === 'interactive' && !p.phone ? CORE[(CORE.indexOf(p) + 1) % CORE.length] : WK_Y[(WK_Y.indexOf(p) + 1) % WK_Y.length];
  const first = p.imgs && p.imgs[0];
  const isPdf = u => /\.pdf(?:[?#].*)?$/i.test(u || '');
  const links = (p.url || p.play) ? `<div class="p-links"><div>${p.url ? (isPdf(p.url) ? `<a href="${esc(p.url)}" download data-cur="link">下载文档 ↓</a>` : `<a href="${esc(p.url)}" target="_blank" rel="noopener" data-cur="link">打开看看 ↗</a>`) : ''}${p.play ? `<a class="alt" href="${esc(p.play)}" target="_blank" rel="noopener" data-cur="link">玩玩互动 ↗</a>` : ''}</div></div>` : '';
  // 宠物档案：先放可交互样机（先启动屏，再进内容页），样机下面放桌面预览（和说明正文同一列），再是说明
  const desk = p.phone && first ? `<section class="ph-desk"><figure class="cs-fig"><img src="${imgBig(first)}" width="${first.w}" height="${first.h}" alt="${esc(p.t + ' · ' + (first.cap || ''))}" data-g="0" data-cur="view"></figure></section>` : '';
  const hero = p.phone ? phoneHTML(p) + links : !first ? links : isVideo(p)
    ? `<section class="p-hero"><video controls playsinline webkit-playsinline x5-playsinline preload="none" poster="${esc(first.poster || first.url)}" src="${esc(p.video)}"></video></section>
       ${links}`
    : `<section class="p-hero port"><figure><img${p.cut ? ' class="cut"' : ''} src="${imgBig(first)}" width="${first.w}" height="${first.h}" alt="${esc(p.t + (first.cap ? ' · ' + first.cap : ''))}" data-g="0" data-cur="view">${(first.cap || '').trim() && p.type !== '书籍' ? `<figcaption class="tiny">(01) ${esc(first.cap.trim())}</figcaption>` : ''}</figure></section>${links}`;
  const PL = pics(p);
  const rest = !first || isVideo(p) ? [] : PL.slice(1);
  if (p.phone) requestAnimationFrame(() => phoneInit(v));
  const n = nPic(p);
  const hasX = !isCase(p) && p.extra && p.extra.pal && p.extra.els && p.extra.so; // 有色彩 / 元素 / 社媒的海报与插画作品：样机单独成「样机展示」放在社媒发布前
  const mk = hasX ? rest.filter(isMock).map(im => ({ im, g: PL.indexOf(im) })) : [];
  const shown = rest.filter(im => !(hasX && isMock(im)));
  // 网站作品只从「网页」进来，不在作品列表里；海报 / 插画 / AI电商产品仍回到作品页（筛选保持离开前的状态）
  const back = p.f === 'interactive' ? { href: '#work', label: '返回网页', filter: 'web' } : { href: '#work', label: '全部作品' };
  v.innerHTML = `<div class="p-top">
      <a class="p-back" href="${back.href}"${back.filter ? ` data-filter="${back.filter}"` : ''}>← ${back.label}</a>
      <h1>${esc(p.t)}</h1>
      <p class="p-sub">${esc(p.type)} — ${catOf(p)}</p>
      <div class="p-meta"><div><span>类型</span>${esc(p.type)}</div><div><span>分区</span>${catOf(p)}</div><div><span>年份</span>${p.year || '—'}</div><div><span>${isVideo(p) || p.phone ? '形式' : '画面'}</span>${p.phone ? '可交互原型 + 说明图' : isVideo(p) ? '宣传视频 + 网站 / 互动' : n + ' 张' + (n > 1 ? '（系列）' : '')}</div></div>
    </div>
    ${hero}
    ${desk}
    ${isCase(p) ? caseHTML(p) + (p.tags && p.tags.length ? `<section class="p-body cs cs-tags"><div class="cs-c"><div class="tags rv">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div></div></section>` : '') : `<section class="p-body"><div class="label rv"><b>(01)</b> 作品说明</div><div class="txt rv"><p>${esc(p.desc)}</p></div>${p.tags && p.tags.length ? `<div class="tags rv">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}</section>`}
    ${shown.length && !(isCase(p) && rest.every((_, j) => caseUsed(p).has(j + 1))) ? `<section class="gallery">${rest.map((im, j) => { if (isCase(p) && caseUsed(p).has(j + 1)) return ''; if (hasX && isMock(im)) return ''; return `<figure class="rv"><img${p.cut ? ' class="cut"' : ''} loading="lazy" decoding="async" src="${imgBig(im)}" width="${im.w}" height="${im.h}" alt="${esc(p.t + ' · ' + im.cap)}" data-g="${j + 1}" data-cur="view">${p.type === '书籍' ? '' : `<figcaption>(${String(j + 2).padStart(2, '0')}) ${esc((im.cap || '').trim() || p.t)}</figcaption>`}</figure>`; }).join('')}</section>` : ''}
    ${extraHTML(p, mk)}
    <a class="next" href="#work-${nx.id}" data-cur="view"><span class="tiny">下一件 →</span><h3>${esc(nx.t)}</h3></a>`;
  v.onclick = e => {
    const X = p.extra, el = X && e.target.closest('img[data-e]'), so = X && e.target.closest('img[data-so]');
    if (el) return openLB(X.els.map(x => ({ src: x.url, t: p.t, cap: '元素提取 · ' + x.l })), +el.dataset.e);
    if (so) return openLB([{ src: X.so.url + '?v=r35', t: p.t, cap: '社媒发布' }], 0);
    const im = e.target.closest('img[data-g]'); if (!im || !p.imgs) return; openLB(PL.map(x => ({ src: x.url, t: p.t, cap: x.cap, cut: p.cut })), +im.dataset.g);
  };
}
/* 海报 / 插画详情页：(02) 色彩搭配 · (03) 元素提取 · (04) 社媒发布 */
function extraHTML(p, mk = []) {
  const X = p.extra; if (!X || !X.pal || !X.els || !X.so) return '';
  const n = X.els.length, c = n <= 2 ? n : (n % 3 === 0 && n % 4 ? 3 : 4), big = n <= 3;
  const sw = X.pal.map(([h, s]) => `<div class="s"><i style="background:${h}"></i><b>${h}</b><span>${s}%</span></div>`).join('');
  const bar = X.pal.map(([h, s]) => `<i style="background:${h};flex:${s}"></i>`).join('');
  const els = X.els.map((x, j) => `<figure class="el${j === 0 && c === 4 && n % 4 === 3 ? ' wd' : ''}${j === 0 && n % 2 ? ' wm' : ''}"><div class="ph"><img loading="lazy" decoding="async" src="${big ? x.url : (x.thumb || x.url)}" width="${x.w}" height="${x.h}" alt="${esc(x.l)}" data-e="${j}" data-cur="view"></div><figcaption><b>${String(j + 1).padStart(2, '0')}</b>${esc(x.l)}</figcaption></figure>`).join('');
  return `<section class="rx"><div class="label rv"><b>(02)</b> 色彩搭配</div><div class="rx-c rv"><div class="sw">${sw}</div><div class="bar">${bar}</div></div></section>
    <section class="rx"><div class="label rv"><b>(03)</b> 元素提取</div><div class="rx-c rv"><div class="eg" style="--c:${c}">${els}</div>${X.cr ? `<p class="cr">${esc(X.cr)}</p>` : ''}</div></section>
    ${mk.length ? `<section class="rx"><div class="label rv"><b>(04)</b> 样机展示</div><div class="rx-c rv"><div class="mk" style="--mc:${mk.length>1?2:1}">${mk.map(({ im, g }) => `<figure class="so"><img loading="lazy" decoding="async" src="${imgBig(im)}" width="${im.w}" height="${im.h}" alt="${esc(p.t)} · 样机" data-g="${g}" data-cur="view"></figure>`).join('')}</div></div></section>` : ''}
    <section class="rx"><div class="label rv"><b>(${mk.length ? '05' : '04'})</b> 社媒发布</div><div class="rx-c rv"><figure class="so"><img loading="lazy" decoding="async" src="${X.so.url}?v=r35" width="${X.so.w}" height="${X.so.h}" alt="${esc(p.t)} · 社媒发布" data-so="1" data-cur="view"></figure></div></section>`;
}

/* ---------- WEB · 网站：芬达 / Bose / 元素诀（复用作品页的视频 + 按钮 + 说明样式，点进对应作品页） ---------- */
(() => {
  $('#webList').innerHTML = WEB.map((p, i) => {
    const im = p.imgs && p.imgs[0];
    const media = !im ? '' : p.video
      ? `<a class="wb-media rv" href="#work-${p.id}" data-cur="view" aria-label="${esc(p.t)} · 看作品"><video muted loop playsinline webkit-playsinline x5-playsinline preload="none" poster="${esc(im.poster || im.url)}" src="${esc(p.video)}" width="${im.w}" height="${im.h}"></video><i class="play"></i><span class="wb-go">看看 ↗</span></a>`
      : `<a class="wb-media rv" href="#work-${p.id}" data-cur="view" aria-label="${esc(p.t)} · 看作品"><img src="${esc(im.url)}" alt="${esc(p.t)}" width="${im.w}" height="${im.h}"><span class="wb-go">看看 ↗</span></a>`;
    return `<article class="web-item">
      ${media ? `<section class="p-hero">${media}</section>` : ''}
      <div class="p-links"><div>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener" data-cur="link">打开看看 ↗</a>` : ''}${p.play ? `<a class="alt" href="${esc(p.play)}" target="_blank" rel="noopener" data-cur="link">玩玩互动 ↗</a>` : ''}</div></div>
      <section class="p-body"><div class="label rv"><b>(${String(i + 1).padStart(2, '0')})</b> ${esc(p.type)} · ${p.year || ''}</div><h3 class="rv"><a href="#work-${p.id}" data-cur="view">${esc(p.t)}</a></h3><div class="txt rv"><p>${esc(descIntro(p))}</p></div>${p.tags && p.tags.length ? `<div class="tags rv">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}<div class="more rv"><a href="#work-${p.id}" data-cur="view">作品详情 →</a></div></section>
    </article>`;
  }).join('');
  if (FINE && !REDUCE) $$('#webList .wb-media').forEach(m => { const vd = $('video', m); if (!vd) return;
    m.addEventListener('pointerenter', () => { vd.play().then(() => m.classList.add('playing')).catch(() => {}); });
    m.addEventListener('pointerleave', () => { vd.pause(); m.classList.remove('playing'); }); });
})();

/* ---------- ABOUT ---------- */
$('#abTitle').innerHTML = esc(ME.title).replace('你好，', '你好，<br>').replace('樊文财', '<em>樊文财</em>');
(() => { // 同心圆 · 靶心
  let s = ''; for (let r = 96; r > 6; r -= 7) s += `<circle r="${r}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".5"/>`;
  s += `<circle r="22" fill="#FF5B2E"/><circle r="13" fill="#2B30C8"/><circle r="6" fill="#FFD23F"/>`;
  $('#abRings').innerHTML = s;
})();
const contacts = ME.contacts || [];
const ctl = c => c.href ? `<a href="${esc(c.href)}" data-cur="link">${esc(c.value)}</a>` : `<button data-copy="${esc(c.value)}" data-label="${esc(c.label)}" data-cur="link">${esc(c.value)}</button>`;
$('#ncBack').insertAdjacentHTML('afterbegin', `<div class="ph"><img class="av" src="${ME.avatar}" alt="樊文财" loading="lazy"><b>FAN<br>WEN<br>CAI</b></div><h4>樊文财</h4><p class="role">视觉传达设计</p><dl>${contacts.map(c => `<dt>${esc(c.label)}</dt><dd>${ctl(c)}</dd>`).join('')}</dl>`);
$('#cv').innerHTML = ME.sections.map(s => `<div class="${s.h === '项目经验' ? 'wide' : ''}"><h5><b>${esc(s.h)}</b></h5><ul>${(s.items || []).map(it => `<li><span>${esc(it.date)}</span><span>${it.desc ? `<b class="pt">${esc(it.text)}</b><em class="pd">${esc(it.desc)}</em>` : esc(it.text)}</span></li>`).join('')}${(s.body || []).map(t => `<li class="p"><span>${typeof t === 'object' ? `<b class="pt" style="display:inline">${esc(t.label)}：</b>${esc(t.text)}` : esc(t)}</span></li>`).join('')}</ul></div>`).join('')
  + `<div class="wide"><h5><b>擅长</b></h5><div class="skills" style="margin-top:14px">${(ME.skills || []).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>`;
$('#ways').innerHTML = contacts.map(c => c.href
  ? `<a class="way" href="${esc(c.href)}" data-cur="link"><span>${esc(c.label)}</span><strong>${esc(c.value)}</strong><em>点了发邮件 ↗</em></a>`
  : `<button class="way" data-copy="${esc(c.value)}" data-label="${esc(c.label)}" data-cur="link"><span>${esc(c.label)}</span><strong>${esc(c.value)}</strong><em>点一下复制</em></button>`).join('');
$('#footInfo').innerHTML = `<b>樊文财 FAN</b>视觉传达设计 · 海报 / 插画 / AI 电商产品 / 网站<br>${contacts.map(c => `${esc(c.label)} — ${ctl(c)}`).join('<br>')}`;
$('#toTop').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });
/* 页脚比视口还高时（矮屏 / 横屏）取消揭幕，回到普通文档流，避免 FAN 被裁掉且滚不到 */
const syncFoot = () => {
  const f = $('#foot'); if (!f) return;
  document.body.classList.toggle('foot-static', f.getBoundingClientRect().height >= innerHeight - 8);
};
syncFoot();
addEventListener('resize', syncFoot);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncFoot);


(() => { // 名片翻面 + 跟随倾斜
  const nc = $('#nc'), tilt = $('#ncTilt'); let touched = false;
  const set = f => { nc.classList.toggle('flip', f); nc.setAttribute('aria-pressed', f); };
  nc.addEventListener('click', e => { if (e.target.closest('a,button')) return; touched = true; set(!nc.classList.contains('flip')); });
  nc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touched = true; set(!nc.classList.contains('flip')); } });
  const hero = $('#abHero');
  if (FINE) {
    hero.addEventListener('pointermove', e => { const r = nc.getBoundingClientRect(); const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
      const cx = Math.max(-1.2, Math.min(1.2, x)), cy = Math.max(-1.2, Math.min(1.2, y));
      tilt.style.setProperty('--ry', cx * 22 + 'deg'); tilt.style.setProperty('--rx', -cy * 14 + 'deg');
      $$('.glare', nc).forEach(g => { g.style.setProperty('--gx', (50 + x * 60) + '%'); g.style.setProperty('--gy', (50 + y * 60) + '%'); }); });
    hero.addEventListener('pointerleave', () => { ['--ry', '--rx', '--rz'].forEach(k => tilt.style.setProperty(k, '0deg')); ['--tx', '--ty'].forEach(k => tilt.style.setProperty(k, '0px')); });
  }
  const o = new IntersectionObserver(es => { if (es[0].isIntersecting) setTimeout(() => { if (!touched && $('#v-about').classList.contains('on')) set(true); }, 2600); }, { threshold: .6 }); o.observe(nc);
  addEventListener('hashchange', () => { touched = false; set(false); });
})();


/* ---------- ABOUT: 工牌 · 两条挂绳吊着，从上面掉下来 ---------- */
const lanyard = (() => {
  const hero = $('#abHero'), badge = $('#badge'), svg = $('#straps'), G = $('#strapG'), lan = $('#lan');
  const S = .78, SW = 22, UNIT = 'FANWENCAI · ';
  const NS = 'http://www.w3.org/2000/svg';
  let A = [], L = 300, bw = 330, bh = 513, C = { x: 0, y: 0 }, V = { x: 0, y: 0 }, th = 0, om = 0, rest = { x: 0, y: 0 }, running = false, phase = 0, unitLen = 120, last = 0, active = false;
  const paths = [], tps = [];
  for (let i = 0; i < 2; i++) {
    const p = document.createElementNS(NS, 'path'); p.id = 'strap' + i; p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#FF5B2E'); p.setAttribute('stroke-width', SW);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('dominant-baseline', 'central');
    const tp = document.createElementNS(NS, 'textPath'); tp.setAttribute('href', '#strap' + i); tp.textContent = UNIT.repeat(40);
    t.appendChild(tp); G.appendChild(p); G.appendChild(t); paths.push(p); tps.push(tp);
  }
  function layout() {
    const hr = hero.getBoundingClientRect(), W = hero.clientWidth, mob = innerWidth <= 860;
    bw = mob ? Math.min(280, innerWidth * .72) : Math.max(270, Math.min(330, innerWidth * .24));
    badge.style.setProperty('--bw', bw + 'px'); bh = bw * 14 / 9 * S;
    let a1, a2;
    if (mob) { // 夹在 logo 和导航之间
      const lg = $('.logo').getBoundingClientRect(), nv = $('.nav').getBoundingClientRect();
      a1 = lg.right - hr.left + 8 + SW / 2; a2 = nv.left - hr.left - 8 - SW / 2;
      if (!(a2 - a1 > 44)) { const m = W / 2; a1 = m - 26; a2 = m + 26; }
    }
    else {
      const nav = $('.nav a[data-r=about]').getBoundingClientRect(), ck = $('#clock').getBoundingClientRect();
      a1 = nav.right - hr.left + 14 + SW / 2; a2 = ck.left - hr.left - 14 - SW / 2;
      if (a2 - a1 < 120) { const m = (a1 + a2) / 2; a1 = m - 60; a2 = m + 60; }
    }
    // 卡牌停的高度仍以导航线为基准
    const hb = $('.hdr').getBoundingClientRect(), navB = $('.nav').getBoundingClientRect().bottom, ckB = mob ? 0 : $('#clock').getBoundingClientRect().bottom;
    const top = Math.round(Math.max(navB, ckB, hb.bottom) + 6);
    A = [{ x: a1, y: -4 }, { x: a2, y: -4 }]; // 从屏幕顶边垂下来
    const half = (a2 - a1) / 2, cy = mob ? 96 : Math.max(130, Math.min(200, innerHeight - top - bh - 110));
    L = Math.hypot(half, top + cy + 4);
    rest = { x: (a1 + a2) / 2, y: top + cy };
    hero.style.setProperty('--abTop', (rest.y + bh + 60) + 'px');
    if (unitLen === 120) { try { const n = tps[0].getComputedTextLength(); if (n > 0) unitLen = n / 40; } catch (e) {} }
  }
  function render() {
    for (let i = 0; i < 2; i++) {
      const a = A[i];
      const o = (i ? 7 : -7), ex = C.x + o * Math.cos(th), ey = C.y - o * Math.sin(th); // 两根线分别收进夹子左右，不交叉
      const d = Math.hypot(ex - a.x, ey - a.y), sag = d < L - 1 && C.y > 0 ? Math.sqrt(3 * d * (L - d) / 8) : 0; // 松的时候自然下垂，两根始终一样长
      const ux = (ex - a.x) / (d || 1), uy = (ey - a.y) / (d || 1), sx0 = a.x - ux * 40, sy0 = a.y - Math.abs(uy) * 40 - 10; // 往屏幕外多延一段，顶边不露线头
      paths[i].setAttribute('d', `M${sx0.toFixed(1)} ${sy0.toFixed(1)}L${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + ex) / 2).toFixed(1)} ${((a.y + ey) / 2 + 2 * sag).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      tps[i].setAttribute('startOffset', (phase - unitLen).toFixed(1));
    }
    badge.style.transform = `translate(${(C.x - bw / 2).toFixed(1)}px,${(C.y + 14).toFixed(1)}px) rotate(${(-th).toFixed(4)}rad) scale(${S})`;
  }
  const g = 2600, k = 1100;
  function step(dt) {
    const F = { x: 0, y: g };
    for (const a of A) {
      const dx = C.x - a.x, dy = C.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d > L && C.y > a.y) { const ux = dx / d, uy = dy / d, f = k * (d - L), va = V.x * ux + V.y * uy; F.x -= ux * (f + va * 9); F.y -= uy * (f + va * 9); }
    }
    V.x += F.x * dt; V.y += F.y * dt; V.x *= 1 - 1.6 * dt; V.y *= 1 - 1.6 * dt;
    C.x += V.x * dt; C.y += V.y * dt;
    // 卡牌绕夹子摆动：在夹子的加速度坐标系里，等效重力 = g - a
    const l = bh * .5, geX = -F.x, geY = g - F.y; // 夹子坐标系里的等效重力
    const alpha = (geX * Math.cos(th) - geY * Math.sin(th)) / l - 2.2 * om;
    om += alpha * dt; th += om * dt;
  }
  function tick(now) {
    if (!active) { running = false; return; }
    const dt = Math.min(.033, (now - (last || now)) / 1000); last = now;
    phase = (phase + dt * 38) % unitLen;
    if (!REDUCE) { const n = 4; for (let i = 0; i < n; i++) step(dt / n); }
    render();
    requestAnimationFrame(tick);
  }
  function start() { active = true; if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }
  function drop() {
    layout();
    if (REDUCE) { C = { ...rest }; V = { x: 0, y: 0 }; th = 0; om = 0; }
    else { C = { x: rest.x + 34, y: -bh - 60 }; V = { x: 0, y: 300 }; th = .09; om = 0; }
    render(); badge.classList.add('ready'); start();
  }
  function stop() { active = false; badge.classList.remove('ready'); }
  addEventListener('resize', () => { if (!active) return; const ox = C.x - rest.x, oy = C.y - rest.y; layout(); C.x = rest.x + ox * 0; C.y = rest.y + oy * 0; });
  if (FINE) { let lx = null; badge.addEventListener('pointermove', e => { if (lx != null) om += Math.max(-.6, Math.min(.6, (e.clientX - lx) * .004)); lx = e.clientX; }); badge.addEventListener('pointerleave', () => { lx = null; }); }
  return { drop, stop, state: () => ({ C, rest, th, A, L }) };
})();

/* ---------- 所有页面（含顶部导航）都弹字，就在点击的位置 ---------- */
document.addEventListener('pointerdown', e => {
  if (e._boomed || e.button > 0) return;
  const t = e.target; if (t.closest && t.closest('.fl,.go,video,iframe,.lb')) return;
  const fire = CYCLE[cycleI]; if (!(FINE && e.pointerType === 'mouse')) cycleI = (cycleI + 1) % CYCLE.length;
  const k = document.createElement('div'); k.className = 'boom fx'; k.textContent = fire;
  k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px';
  k.style.setProperty('--rot', (Math.random() * 24 - 12) + 'deg'); document.body.appendChild(k); setTimeout(() => k.remove(), 950);
});

/* ---------- HOME: hero letters ---------- */
$('#ftw').innerHTML = [...'FAN WENCAI'].map((c, i) => c === ' ' ? `<span style="--i:${i}">&nbsp;</span>` : `<span style="--i:${i}">${c}</span>`).join('');

/* ---------- HOME: target field (同心圆靶场) ---------- */
const field = { active: true };
(() => {
  const cv = $('#field'), ctx = cv.getContext('2d'), hero = $('#hero');
  let iT0 = null; const expoOut = k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k), backOut = k => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  let Wd = 0, Ht = 0, dpr = 1, mx = -999, my = -999, sx = -999, sy = -999, t0 = performance.now(); const booms = [];
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); Wd = cv.clientWidth; Ht = cv.clientHeight; cv.width = Wd * dpr; cv.height = Ht * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('.fl,.go')) return;
    if (!$('#v-home').classList.contains('on')) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (y < 0 || y > b.height) return;
    e._boomed = true; booms.push({ x, y, r: 0, a: 1 });
    const fire = CYCLE[cycleI]; if (!(FINE && e.pointerType === 'mouse')) cycleI = (cycleI + 1) % CYCLE.length;
    const k = document.createElement('div'); k.className = 'boom'; k.textContent = fire;
    k.style.left = x + 'px'; k.style.top = y + 'px'; k.style.setProperty('--rot', (Math.random() * 24 - 12) + 'deg'); hero.appendChild(k); setTimeout(() => k.remove(), 950);
  });
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
  function draw(now) {
    requestAnimationFrame(draw);
    if (!field.active || !visible) return;
    if (cv.clientWidth !== Wd || cv.clientHeight !== Ht) size();
    const t = (now - t0) / 1000, ip = iT0 == null ? Infinity : now - iT0; // ip：出场动效已经走了多少 ms
    sx += (mx - sx) * .14; sy += (my - sy) * .14; if (mx < -900) { sx = sy = -999; }
    ctx.clearRect(0, 0, Wd, Ht);
    const cx = Wd * (Wd < 700 ? .62 : .7), cy = Ht * .46, gap = Wd < 700 ? 15 : 19, R = Wd < 700 ? 110 : 160;
    const maxR = Math.hypot(Math.max(cx, Wd - cx), Math.max(cy, Ht - cy)) + 40;
    // 水波：圆圈一直慢慢往外荡开，同时有一道径向波在圈里流过
    const flow = REDUCE ? 0 : t * 13, n0 = Math.floor(flow / gap), frac = flow - n0 * gap;
    ctx.lineWidth = 1;
    for (let j = 0; ; j++) {
      let r0 = gap * 1.2 + j * gap + frac; if (r0 > maxR) break;
      const id = j - n0; let fade = j === 0 ? frac / gap : 1;
      if (ip < 1500) { const k = Math.max(0, Math.min(1, (ip - 220 - r0 / maxR * 800) / 700)), e = expoOut(k); if (!k) continue; r0 *= .8 + .2 * e; fade *= k; } // 圆圈从靶心一圈圈荡开
      const seg = Math.max(60, Math.floor(r0 / 4));
      const wave = REDUCE ? 0 : Math.sin(r0 * .045 - t * 2.1) * 2.4;
      ctx.beginPath();
      for (let s = 0; s <= seg; s++) {
        const a = s / seg * Math.PI * 2;
        let r = r0 + wave + (REDUCE ? 0 : Math.sin(a * 5 + t * .8 + id * .35) * 1.2);
        let x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (sx > -900) { const dx = x - sx, dy = y - sy, d2 = dx * dx + dy * dy, f = Math.exp(-d2 / (R * R)), d = Math.sqrt(d2) || 1; x += dx / d * f * 34; y += dy / d * f * 34; }
        for (const b of booms) { const bx = x - b.x, by = y - b.y, d = Math.hypot(bx, by) || 1, ring = Math.exp(-((d - b.r) ** 2) / (36 * 36)) * b.a; x += bx / d * ring * 26; y += by / d * ring * 26; }
        s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = ((id % 6) + 6) % 6 === 0 ? `rgba(255,210,63,${.75 * fade})` : `rgba(255,255,255,${.34 * fade})`;
      ctx.stroke();
    }
    // 靶心
    let ox = 0, oy = 0; if (sx > -900) { ox = (sx - cx) * .04; oy = (sy - cy) * .04; }
    const s1 = ip < 700 ? backOut(Math.min(1, ip / 520)) : 1, s2 = ip < 800 ? backOut(Math.max(0, Math.min(1, (ip - 140) / 480))) : 1; // 靶心弹出来
    if (s1 > 0) { ctx.fillStyle = '#FF5B2E'; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, gap * 1.7 * s1, 0, 7); ctx.fill(); }
    if (s2 > 0) { ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.arc(cx + ox * 1.8, cy + oy * 1.8, gap * .7 * s2, 0, 7); ctx.fill(); }
    for (let i = booms.length - 1; i >= 0; i--) { const b = booms[i]; b.r += 9; b.a *= .965; if (b.a < .03) booms.splice(i, 1); }
  }
  requestAnimationFrame(draw);

  /* 浮出的作品卡（跟着鼠标轨迹冒出来） */
  const box = $('#floats'), POOL = WK.filter(p => !isVideo(p) && p.imgs && p.imgs[0]); let acc = 0, px = null, py = null, lastT = 0, lastIdx = -1;
  const spawn = (x, y, dropIn) => {
    if (!POOL.length) return;
    let i; do { i = Math.floor(Math.random() * POOL.length); } while (i === lastIdx && POOL.length > 1); lastIdx = i; const p = POOL[i];
    const a = document.createElement('a'); a.className = 'fl'; a.href = '#work-' + p.id; a.dataset.cur = 'view'; a.setAttribute('aria-label', '打开作品 ' + p.t);
    const ox = (Math.random() - .5) * 140, oy = (Math.random() - .5) * 110;
    const bw = box.clientWidth, bh = box.clientHeight, m = bw < 700 ? 66 : 110;
    a.style.left = Math.max(m, Math.min(bw - m, x + ox)) + 'px'; a.style.top = Math.max(m + 90, Math.min(bh - m - 90, y + oy)) + 'px';
    a.style.setProperty('--rot', (Math.random() * 14 - 7).toFixed(1) + 'deg');
    a.innerHTML = `<img src="${imgSmall(p.cover || p.imgs[0])}" alt=""><div class="ft"><span>${esc(p.t)}</span><span>${esc(p.year || p.type)}</span></div>`;
    if (p.cover) a.classList.add('bare');
    if (dropIn) { a.classList.add('drop'); setTimeout(() => a.classList.remove('drop'), 900); }
    box.appendChild(a); requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add('in')));
    let hold = false, dead = false; const kill = () => { if (dead) return; if (hold) { a._k = setTimeout(kill, 600); return; } dead = true; a.classList.add('out'); setTimeout(() => a.remove(), 700); };
    a.addEventListener('pointerenter', () => { hold = true; }); a.addEventListener('pointerleave', () => { hold = false; });
    a._k = setTimeout(kill, 2600 + Math.random() * 900);
    const all = $$('.fl:not(.out)', box); if (all.length > 4) { const o = all[0]; clearTimeout(o._k); o.classList.add('out'); setTimeout(() => o.remove(), 700); }
  };
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = hero.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (px != null) acc += Math.hypot(x - px, y - py); px = x; py = y; const now = performance.now();
    if (playing) { acc = 0; return; } // 出场动效期间不跟鼠标冒卡（作品卡不伴随出场动画出现）
    const fr = $('#ftw').getBoundingClientRect(); if (e.clientX >= fr.left && e.clientX <= fr.right && e.clientY >= fr.top - 10 && e.clientY <= fr.bottom + 10) { acc = 0; px = x; py = y; return; }
    if (acc > 380 && now - lastT > 700) { acc = 0; lastT = now; spawn(x, y); }
  });
  hero.addEventListener('pointerleave', () => { px = py = null; });
  // 触屏：点一下冒一张；打开时先冒三张
  hero.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || e.target.closest('.fl,.go')) return; const b = hero.getBoundingClientRect(); spawn(e.clientX - b.left, e.clientY - b.top); });
  const SPOTS = [[.3, .42], [.55, .3], [.78, .5]];
  const intro = () => { SPOTS.forEach(([fx, fy], i) => setTimeout(() => { if (box.clientWidth) spawn(box.clientWidth * fx, box.clientHeight * fy); }, 500 + i * 380)); };
  /* 出场动效：靶心弹出 → 圆圈荡开 → FAN WENCAI 逐字从下往上露出 → 导航/简介/时间淡入 → 靶心分出一颗落到下面变成 ↓ → 三张作品卡落下摆正
     点击 / 滚轮 / 按键 / 触摸 任意一下就直接跳到最终画面；减少动态效果时不播 */
  const de = document.documentElement; let timers = [], drop = null, dropAnim = null, playing = false, first = true;
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function finish() {
    if (!playing) return; playing = false; timers.forEach(clearTimeout); timers = [];
    iT0 = null; if (dropAnim) dropAnim.cancel(); if (drop) drop.remove(); drop = dropAnim = null;
    de.classList.remove('hi', 'hi-go'); ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => removeEventListener(ev, finish, true));
  }
  field.play = () => {
    if (REDUCE) { de.classList.remove('hi'); if (first) intro(); first = false; return; }
    first = false; if (playing) finish();
    playing = true; de.classList.remove('hi-go'); void de.offsetWidth; de.classList.add('hi'); iT0 = performance.now();
    $$('.fl', box).forEach(x => x.remove());
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, finish, { capture: true, passive: true }));
    // 靶心分出来的一颗：落到底部变成「看作品」的 ↓ 圆
    later(() => {
      const hb = hero.getBoundingClientRect(), g = $('#toNext b').getBoundingClientRect(), mob = hb.width < 700;
      const sx0 = hb.width * (mob ? .62 : .7), sy0 = hb.height * .46, d0 = (mob ? 15 : 19) * 3.4, tx = g.left + g.width / 2 - hb.left, ty = g.top + g.height / 2 - hb.top;
      drop = document.createElement('div'); drop.className = 'hi-drop'; drop.innerHTML = '<i></i><b>↓</b>'; hero.appendChild(drop);
      const mx = sx0 + (tx - sx0) * .35, my = sy0 + (ty - sy0) * .2;
      dropAnim = drop.animate([
        { left: sx0 + 'px', top: sy0 + 'px', width: d0 + 'px', height: d0 + 'px', offset: 0 },
        { left: mx + 'px', top: (sy0 - 26) + 'px', width: d0 * .8 + 'px', height: d0 * .8 + 'px', offset: .28, easing: 'cubic-bezier(.55,0,.75,.2)' },
        { left: tx + 'px', top: ty + 'px', width: '36px', height: '30px', offset: .86, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { left: tx + 'px', top: ty + 'px', width: '34px', height: '34px', offset: 1 }
      ], { duration: 720, easing: 'linear', fill: 'forwards' });
      $('i', drop).animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .5 }, { transform: 'scale(0)', opacity: 0 }], { duration: 720, fill: 'forwards' });
      $('b', drop).animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: 720, fill: 'forwards' });
      dropAnim.onfinish = () => { de.classList.add('hi-go'); if (drop) drop.remove(); drop = dropAnim = null; };
    }, 1480);
    // 三张作品卡落到原来的位置，带一点旋转回正
    // 作品卡不跟出场动效一起出现：出场只有靶心 / 圆圈 / 字 / 导航 / ↓；结束后鼠标划过照常冒卡
    later(() => { playing = true; finish(); }, 2250); // 最后一段（靶心落成 ↓）约 2.2s 结束，不留空白等待
  };
  // 封面是一道门：滚轮 / 触控板 / 手指滑 / 键盘都不动，只有点「看作品」才进去（和参考站一样）
  $('#toNext').addEventListener('click', e => { e.stopPropagation(); gate.open(); });
})();

/* ---------- FAN cursor ---------- */
if (FINE) {
  const cur = $('#cur'), word = $('#curWord'); let lastX = 0;
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; cur.classList.add('on');
    cur.classList.toggle('off', !!(e.target.closest && e.target.closest('video,iframe')));
    const v = Math.max(-18, Math.min(18, (e.clientX - lastX) * 1.2)); lastX = e.clientX; cur.style.setProperty('--r', v + 'deg');
    const el = e.target.closest && e.target.closest('[data-cur],a,button,[role=button]');
    cur.classList.toggle('c-link', !!el);
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => cur.classList.remove('on'));
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; if (e.target.closest && e.target.closest('video,iframe')) return; setTimeout(() => { cycleI = (cycleI + 1) % CYCLE.length; word.textContent = CYCLE[cycleI]; }, 0); cur.style.setProperty('--s', .72); setTimeout(() => cur.style.setProperty('--s', 1.2), 120); setTimeout(() => cur.style.removeProperty('--s'), 380); });
  let still; document.addEventListener('pointermove', () => { clearTimeout(still); still = setTimeout(() => cur.style.setProperty('--r', '0deg'), 120); }, { passive: true });
}

/* ---------- 内页眼睛（封面以外的所有页面，和封面靶心一样大）：瞳孔一直看着鼠标；跟着鼠标走，靠近就往后退，隔开约 130px，最近 110px，不贴上来 ---------- */
if (FINE) {
  const el = $('#eyeC'), pu = $('i', el), cur = $('#cur'), de = document.documentElement, R = 32.3, RP = 13.3, GAP = 130, FLOOR = 110;
  let mx = null, my = null, x = 0, y = 0, vx = 0, vy = 0, s = 0, vs = 0, px = 0, py = 0, on = false, born = false, last = 0;
  let fr = 0, overText = false, lastOp = -1;
  // 圆心 + 四周 4 个点：命中的元素里有没有真正的文字（文字的 range 矩形盖住这个点）；光标 / 眼睛都是 pointer-events:none，不会被命中
  const SKIP = /^(IMG|CANVAS|VIDEO|IFRAME|SVG|PICTURE|HTML|BODY)$/i, rg = document.createRange();
  const hasTextAt = (px, py) => {
    const t = document.elementFromPoint(px, py); if (!t || SKIP.test(t.tagName)) return false;
    for (const n of t.childNodes) { if (n.nodeType !== 3 || !n.nodeValue.trim()) continue; rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (px >= r.left - 2 && px <= r.right + 2 && py >= r.top - 2 && py <= r.bottom + 2) return true; }
    return false;
  };
  const textUnder = (cx, cy) => { const o = R * .62; return hasTextAt(cx, cy) || hasTextAt(cx + o, cy) || hasTextAt(cx - o, cy) || hasTextAt(cx, cy + o) || hasTextAt(cx, cy - o); };
  let dot = null; // 封面靶心在屏幕上的位置（离开封面时小眼睛从这里分出来）
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } }, { passive: true });
  const cover = () => de.classList.contains('gated');
  const appear = () => {
    if (mx == null) return; on = true;
    if (dot && !born) { x = dot.x; y = dot.y; s = 1; } // 从封面靶心分出来（同样大小），一路跟到鼠标旁边
    else if (!born) { x = mx + 70; y = my + 50; s = 0; } // 直接打开内页：在鼠标旁边长出来
    vx = vy = vs = 0; born = true;
  };
  new MutationObserver(() => { if (cover()) { on = false; born = false; } else appear(); }).observe(de, { attributes: true, attributeFilter: ['class'] });
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (cover()) { const h = $('#hero'), b = h && h.getBoundingClientRect(); if (b && b.width) dot = { x: b.left + b.width * (b.width < 700 ? .62 : .7), y: b.top + b.height * .46 }; }
    if (!on && !cover() && mx != null) appear();
    if (mx == null) return;
    // FAN 光标（含 WEN 字）的半宽 / 半高
    const cr = cur.getBoundingClientRect(), hw = cr.width ? cr.width / 2 : 24, hh = cr.height ? cr.height / 2 : 12, ccx = cr.width ? cr.left + hw : mx, ccy = cr.width ? cr.top + hh : my;
    // 圆心到光标矩形的真实距离 ≥ need：不够就沿最近点的方向推出去（光标矩形内部就沿方向 u 推到边上再推）
    const L = ccx - hw, Rr = ccx + hw, T = ccy - hh, B = ccy + hh, dist = (px, py) => Math.hypot(px - Math.max(L, Math.min(Rr, px)), py - Math.max(T, Math.min(B, py)));
    const push = (px, py, need, ux, uy) => {
      let qx = Math.max(L, Math.min(Rr, px)), qy = Math.max(T, Math.min(B, py)), vx_ = px - qx, vy_ = py - qy, d = Math.hypot(vx_, vy_);
      if (d < .5) { const e = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? hh / Math.abs(uy) : 1e9); qx = ccx + ux * e; qy = ccy + uy * e; vx_ = ux; vy_ = uy; d = 1; }
      return d < need ? [qx + vx_ / d * need, qy + vy_ / d * need] : [px, py];
    };
    let dx = x - ccx, dy = y - ccy, d = Math.hypot(dx, dy);
    if (d < 1) { dx = 1; dy = .6; d = Math.hypot(dx, dy); }
    const ux = dx / d, uy = dy / d, edge = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? hh / Math.abs(uy) : 1e9), want = edge + R + GAP;
    let tx, ty;
    if (REDUCE) { [x, y] = push(ccx + hw + R + GAP * .75, ccy + hh + R + GAP * .4, R + GAP, .8, .6); } // 减少动态：固定在光标右下，只有瞳孔在看
    else {
      const clX = v => Math.max(R + 4, Math.min(innerWidth - R - 4, v)), clY = v => Math.max(R + 4, Math.min(innerHeight - R - 4, v));
      [tx, ty] = push(ccx + ux * want, ccy + uy * want, R + GAP, ux, uy); tx = clX(tx); ty = clY(ty);
      if (dist(tx, ty) < (R + GAP) * .9) { // 被屏幕边挤住：绕到朝屏幕中间的那一侧
        const wx = innerWidth / 2 - ccx, wy = innerHeight / 2 - ccy, wd = Math.hypot(wx, wy) || 1, e2 = Math.min(Math.abs(wx / wd) > 1e-3 ? hw / Math.abs(wx / wd) : 1e9, Math.abs(wy / wd) > 1e-3 ? hh / Math.abs(wy / wd) : 1e9) + R + GAP;
        [tx, ty] = push(ccx + wx / wd * e2, ccy + wy / wd * e2, R + GAP, wx / wd, wy / wd); tx = clX(tx); ty = clY(ty);
      }
      const k = 60, c = 13; vx += (k * (tx - x) - c * vx) * dt; vy += (k * (ty - y) - c * vy) * dt; x += vx * dt; y += vy * dt;
      // 绝不贴上来：圆边到光标（含 WEN 字）最近也有 FLOOR（110px）
      [x, y] = push(x, y, R + FLOOR, ux, uy);
    }
    // 只在宠物档案页（有手机样机）把小点推到样机矩形外面；其它页没有 .iph-box，行为不变
    let hideForPhone = false;
    const ph = document.querySelector('#v-project.on .iph-box');
    if (ph) {
      const pr = ph.getBoundingClientRect(), pad = 10, L = pr.left - pad, T = pr.top - pad, Rr = pr.right + pad, Btm = pr.bottom + pad;
      const qx = Math.max(L, Math.min(Rr, x)), qy = Math.max(T, Math.min(Btm, y)), d0 = Math.hypot(x - qx, y - qy);
      if (d0 < R) {
        if (d0 < .5) {
          const dl = x - L, dr = Rr - x, dt = y - T, db = Btm - y, m = Math.min(dl, dr, dt, db);
          if (m === dl) x = L - R; else if (m === dr) x = Rr + R; else if (m === dt) y = T - R; else y = Btm + R;
        } else { x = qx + (x - qx) / d0 * R; y = qy + (y - qy) / d0 * R; }
        const clX = v => Math.max(R + 4, Math.min(innerWidth - R - 4, v)), clY = v => Math.max(R + 4, Math.min(innerHeight - R - 4, v));
        x = clX(x); y = clY(y);
        const qx2 = Math.max(L, Math.min(Rr, x)), qy2 = Math.max(T, Math.min(Btm, y));
        if (Math.hypot(x - qx2, y - qy2) < R - .5) hideForPhone = true; // 被屏幕边挤回样机内：藏起来，绝不压在模型上
      }
    }
    const ts = on ? 1 : 0; if (REDUCE) s = ts; else { vs += (170 * (ts - s) - 20 * vs) * dt; s += vs * dt; if (!on && s < .02) { s = 0; vs = 0; } }
    // 瞳孔
    const qx = mx - x, qy = my - y, qd = Math.hypot(qx, qy) || 1, mo = Math.min(R - RP - 2, 3 + qd * .05), pl = 1 - Math.exp(-dt * 14);
    px += (qx / qd * mo - px) * pl; py += (qy / qd * mo - py) * pl;
    if (++fr % 6 === 0 && s > .01) overText = textUnder(x, y); // 压到文字上就淡到 0.85（每 6 帧查一次）
    const op = s > .01 && !hideForPhone ? (overText ? .85 : 1) : 0; if (op !== lastOp) { el.style.opacity = op; lastOp = op; }
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${Math.max(0, s).toFixed(3)})`;
    pu.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0)`;
  }
  requestAnimationFrame(tick);
}

paintMarks();
route();
window.FAN2 = { route, openLB, closeLB, W, lan: lanyard };
};
/* 没有后台时（GitHub Pages 静态副本，或 /api/works 出错）就用仓库里的 data.js，换成和 /api/works 一样的格式再启动。
   路径都用相对路径，放在 /zuopin2/ 子路径下也能用。 */
const POSTER_KEYS = ['interactive-bose-poster', 'interactive-fanta-video-poster', 'interactive-yuansujue-poster', 'interactive-yuansujue-video-poster']; // img/w 里有 .jpg 封面的（和 server/seed.js 的 posterFor 一致）
const pic = (im) => { const o = { url: `img/w/${im.k}.webp`, thumb: `img/t/${im.k}.webp`, w: im.w, h: im.h, cap: im.cap || '' }; if (POSTER_KEYS.includes(im.k)) o.poster = `img/w/${im.k}.jpg`; return o; };
const fromStatic = (WORKS, EXTRA) => WORKS.map((w) => {
  const out = { id: w.id, t: w.t, type: w.type || '', year: w.year || '', f: w.f, desc: w.desc || '', tags: w.tags || [], imgs: (w.imgs || []).map(pic), cut: !!w.cut };
  if (w.video) out.video = w.video.replace(/^\//, '');
  if (w.url) out.url = w.url;
  if (w.play) out.play = w.play;
  const X = EXTRA && EXTRA[w.id];
  if (X && (X.els || []).length && X.so) out.extra = { pal: X.pal || [], cr: X.cr || '', els: X.els.map((e) => ({ url: `img/w/${e.k}.webp`, thumb: `img/t/${e.k}.webp`, w: e.w, h: e.h, l: e.l || '' })), so: { url: `img/w/${X.so.k}.webp`, w: X.so.w, h: X.so.h } };
  return out;
});
// data.js 里也有 const ME，直接当 <script> 加载会和 site.js 冲突，所以取文本在函数作用域里跑
const loadStatic = () => fetch('data.js').then((r) => { if (!r.ok) throw new Error('data.js 加载失败'); return r.text(); }).then((code) => {
  const d = new Function(code + '\n;return { WORKS: typeof WORKS !== "undefined" ? WORKS : null, EXTRA: typeof EXTRA !== "undefined" ? EXTRA : {} };')();
  if (!Array.isArray(d.WORKS) || !d.WORKS.length) throw new Error('data.js 没有作品');
  return fromStatic(d.WORKS, d.EXTRA);
});
const fromApi = () => fetch('/api/works', { headers: { accept: 'application/json' } }).then((r) => {
  if (!r.ok) throw new Error('作品列表加载失败');
  return r.json();
}).then((d) => { if (!Array.isArray(d) || !d.length) throw new Error('作品列表格式不对'); return d; });
// GitHub Pages 上没有后台，不去请求 /api/works（免得控制台多一条 404）
(/\.github\.io$/i.test(location.hostname) ? loadStatic() : fromApi().catch((err) => { console.warn('[作品集2] /api/works 不可用，改用 data.js：', err && err.message); return loadStatic(); }))
.then(boot).catch((err) => {
  console.error(err);
  const t = document.getElementById('toast');
  if (t) { t.textContent = '作品加载失败，请刷新页面'; t.classList.add('on'); }
});
})();
