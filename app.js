(function () {
'use strict';
const COURSES = window.ACE_COURSES, LESSONS = window.ACE_LESSONS, QS = window.ACE_QUESTIONS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'ace200.v1';
const FLAME = '<svg class="streak-flame-icon" width="__S__" height="__S__" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.5 2C12.5 2 18 7.2 18 13a6 6 0 1 1-12 0c0-2.6 1.2-4.8 2.6-6.5.2 1.8 1.3 2.8 2.4 3.1C10.5 6.8 12.5 2 12.5 2z"/></svg>';
const flame = (s, out) => FLAME.replace(/__S__/g, s).replace('streak-flame-icon', 'streak-flame-icon' + (out ? ' is-out' : ''));
const ICON = {
  MTH201: '<path d="M3 19V5M3 19h18M7 15c3-8 6-8 10 0"/>',
  CSC203: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5M15 1v5M9 18v5M15 18v5"/>',
  COS201: '<polyline points="8 6 3 12 8 18"/><polyline points="16 6 21 12 16 18"/><line x1="14" y1="4" x2="10" y2="20"/>',
  IFT211: '<path d="M2 12h4l3-7 6 14 3-7h4"/>'
};
const mark = (c, s = 16) => `<span class="course-mark" aria-hidden="true"><svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">${ICON[c]}</svg></span>`;
const BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
const CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
const CHECK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>';
const WARN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- state ---------- */
const DEF = { name: '', courses: [], onboarded: false, theme: null, progress: {}, attempts: [], days: [], tutor: { date: '', n: 0 }, xp: 0, lab: { lang: 'cpp', code: {}, input: '' }, seenNew: 0 };
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, DEF); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const dayKey = d => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };

/* streak: a day counts once a lesson step or practice set is finished */
function markActive() { const t = dayKey(); if (!S.days.includes(t)) { S.days.push(t); S.days = S.days.slice(-60); } save(); }
function streakInfo() {
  const t = dayKey(), set = new Set(S.days), litToday = set.has(t);
  let k = litToday ? t : addDays(t, -1), n = 0;
  while (set.has(k)) { n++; k = addDays(k, -1); }
  return { n, litToday, out: !litToday && n === 0 && S.days.length > 0 };
}

/* ---------- mastery ---------- */
const qOf = id => QS.find(q => q.id === id);
const topicQs = tid => QS.filter(q => q.topic === tid);
const courseQs = c => QS.filter(q => q.course === c);
function strength(topicId) {
  const a = S.attempts.filter(x => x.topic === topicId).slice(-12);
  if (!a.length) return null;
  return Math.round(100 * a.filter(x => x.ok).length / a.length);
}
function topicStatus(t) {
  if (!t.ready) return 'soon';
  const p = S.progress[t.id] || {}, st = strength(t.id);
  if (st !== null && st < 60) return 'needs';
  if (p.done && st !== null && st >= 80) return 'strong';
  if (p.done || (p.step || 0) > 0) return 'progress';
  return 'new';
}
function coursePct(c) {
  const ready = COURSES[c].topics.filter(t => t.ready);
  if (!ready.length) return 0;
  let sum = 0;
  ready.forEach(t => {
    const p = S.progress[t.id] || {}, L = LESSONS[t.id], st = strength(t.id);
    const lesson = L ? Math.min((p.step || 0) / L.steps.length, 1) : 0;
    sum += 0.4 * lesson + 0.6 * ((st || 0) / 100);
  });
  return Math.round(100 * sum / COURSES[c].topics.length);
}
const blindSpots = () => S.attempts.filter(a => !a.ok && a.conf === 'Very sure').length;
function topErrors() {
  const m = {}; S.attempts.filter(a => !a.ok && a.tag).forEach(a => m[a.tag] = (m[a.tag] || 0) + 1);
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 3);
}
function weakest(course) {
  let best = null;
  COURSES[course || 'CSC203'].topics.forEach(t => { const s = strength(t.id); if (s !== null && (!best || s < best.s)) best = { t, s }; });
  return best;
}

/* ---------- navigation ---------- */
const NAV_SCREENS = new Set(['03-home', '04-course', '05-lesson', '07-practice-result', '09-exam-result', '10-progress', '11-tutor', '12-settings', '16-past', '17-lab']);
const NAV_ALIAS = { '16-past': '03-home', '17-lab': '03-home', '04-course': '03-home', '05-lesson': '03-home', '07-practice-result': '06-practice', '09-exam-result': '03-home', '13-about-creator': '12-settings' };
let cur = '01-intro', ctx = { course: null, topic: null }, stack = [], tutorPage = null, jumpStep = null;
function go(id, opts) {
  opts = opts || {};
  cur = id;
  T('$pageview', { $pathname: '/' + id, screen: id, course: (typeof ctx !== 'undefined' && ctx.course) || null });
  $$('.screen').forEach(s => s.classList.toggle('is-active', s.dataset.screen === id));
  const showNav = NAV_SCREENS.has(id) || id === '06-practice' && !ses.running;
  $('#bottomNav').classList.toggle('is-hidden', !showNav);
  const act = NAV_ALIAS[id] || id;
  $$('#bottomNav .nav-item').forEach(b => b.classList.toggle('is-active', b.dataset.nav === act));
  $('#screenScroll').scrollTop = 0;
  const r = RENDER[id]; if (r) r();
  if (!opts.noHash) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
}
function theme(c) { return c ? 'course-theme-' + COURSES[c].theme : ''; }
function setScreen(id, html, course) {
  const el = $(`[data-screen="${id}"]`);
  el.className = 'screen' + (course ? ' ' + theme(course) : '') + (id === cur ? ' is-active' : '');
  el.innerHTML = html; return el;
}
const wireGo = root => $$('[data-go]', root || document).forEach(b => { if (!b._w) { b._w = 1; b.addEventListener('click', () => go(b.dataset.go)); } });
function openCourse(c) { ctx.course = c; go('04-course'); }
function openTopic(t) {
  ctx.topic = t; const course = Object.keys(COURSES).find(c => COURSES[c].topics.includes(t)); ctx.course = course;
  go('05-lesson');
}
const hashRoute = () => { const h = location.hash.slice(1); return h && $(`[data-screen="${h}"]`) ? h : null; };

/* ---------- home ---------- */
function nextTopic() {
  for (const c of S.courses) for (const t of COURSES[c].topics) if (t.ready) { const p = S.progress[t.id] || {}; if (!p.done) return { c, t }; }
  for (const c of S.courses) for (const t of COURSES[c].topics) if (t.ready) return { c, t };
  return null;
}
function tutorLeft() { const t = dayKey(); if (S.tutor.date !== t) { S.tutor = { date: t, n: 0 }; save(); } return 999; }
function streakBadge() {
  const s = streakInfo();
  const lbl = s.litToday ? s.n + 'd · Lit' : s.n > 0 ? s.n + 'd · Keep lit' : 'Light it';
  return `<button type="button" class="streak-badge ${s.litToday ? '' : 'is-pending'} ${s.n === 0 && !s.litToday ? 'is-out' : ''}" data-go="10-progress" aria-label="${s.n} day streak. Open progress.">${flame(20, s.n === 0 && !s.litToday)}<span>${lbl}</span></button>`;
}

/* ---------- XP, levels, confetti ---------- */
const LV_NAMES = ['Freshman', 'Learner', 'Scholar', 'Sharp Mind', 'Pro', 'Ace'];
const lvl = x => Math.floor(Math.sqrt((x || 0) / 50)) + 1;
function lvInfo(x) { const L = lvl(x), lo = 50 * (L - 1) ** 2, hi = 50 * L * L; return { L, name: LV_NAMES[Math.min(L - 1, LV_NAMES.length - 1)], cur: (x || 0) - lo, need: hi - lo, pct: Math.round(100 * ((x || 0) - lo) / (hi - lo)) }; }
function pop(cls, html, ms) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }
function confetti(n) {
  const cols = ['#FFE45C', '#FF4D8D', '#7C4DFF', '#12C2A5', '#FF5A1F', '#fff'], box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.4}s;--dx:${Math.round(Math.random() * 160 - 80)}px;--rot:${Math.round(Math.random() * 720 - 360)}deg;width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px;`; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
}
function awardXP(n, note) {
  const before = lvl(S.xp); S.xp = (S.xp || 0) + n; save();
  pop('xp-toast', `<b>+${n} XP</b>${note ? ' · ' + esc(note) : ''}`, 1700);
  const after = lvl(S.xp);
  if (after > before) { T('level_up', { level: after }); confetti(110); setTimeout(() => pop('lvl-pop', `<div class="lvl-star">★</div><div>Level ${after}</div><b>${lvInfo(S.xp).name}</b>`, 2800), 350); }
}
const T = (n, p) => { try { window.aceTrack && window.aceTrack(n, p); } catch (e) {} };
const RENDER = {};
RENDER['03-home'] = function () {
  const h = new Date().getHours(), hi = h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
  const nt = nextTopic();
  let cont = '';
  if (nt) {
    const p = S.progress[nt.t.id] || {}, L = LESSONS[nt.t.id], pct = Math.round(100 * Math.min((p.step || 0) / L.steps.length, 1));
    cont = `<button type="button" class="sheet-panel ${theme(nt.c)}" style="text-align:left;cursor:pointer;border-left:8px solid var(--${COURSES[nt.c].theme}-solid);width:100%;" data-topic="${nt.t.id}">
      <div class="row-between"><span class="sticker sticker--course">${nt.c} · ${p.step ? 'CONTINUE' : 'START'}</span><span class="mono muted" style="font-size:13px;">${p.step ? 'Step ' + Math.min(p.step + 1, L.steps.length) + ' of ' + L.steps.length : L.steps.length + ' steps'}</span></div>
      <h2 class="h2" style="margin-top:8px;">${esc(nt.t.title)}</h2>
      <div class="progress-track" style="margin-top:10px;"><div class="progress-fill" style="width:${pct}%;"></div></div></button>`;
  }
  const grid = S.courses.map(c => `<button type="button" class="course-card ${theme(c)}" data-open-course="${c}">
      <div class="row-between">${mark(c)}<span class="mono" style="font-weight:700;">${coursePct(c)}%</span></div>
      <div><div class="mono" style="font-weight:700;">${c}</div><div class="muted" style="font-size:13px;">${COURSES[c].short}</div></div>
      <div class="progress-track"><div class="progress-fill" style="width:${coursePct(c)}%;"></div></div></button>`).join('');
  const left = tutorLeft();
  const missing = ['IFT211', 'MTH201'].filter(c => !S.courses.includes(c));
  const newBanner = missing.length && !S.seenNew ? `<div class="callout callout--example" id="newBanner" style="margin:0;"><div class="callout-title">New on Ace200</div><p style="font-size:15px;margin:0 0 10px;"><strong>${missing.join(' and ')}</strong> ${missing.length > 1 ? 'are' : 'is'} here: Digital Logic Design and Mathematical Methods I, explained with pictures, plus past questions.</p><div class="row-gap"><button type="button" class="btn btn-primary" id="addNewBtn" style="min-height:44px;">Add ${missing.length > 1 ? 'them' : 'it'}</button><button type="button" class="btn btn-secondary" id="hideNewBtn" style="min-height:44px;">Not now</button></div></div>` : '';
  const el = setScreen('03-home', `
    <div class="hero"><span class="blob b1"></span><span class="blob b2"></span><div class="row-between" style="position:relative;z-index:1;align-items:flex-start;gap:10px;"><div><p style="font-size:14px;font-weight:600;opacity:.92;">${hi}</p><h1 class="h1" style="color:#fff;">${S.name ? esc(S.name) + ', ready to ace it?' : 'Ready to ace it?'}</h1></div>${streakBadge()}</div>${(() => { const lv = lvInfo(S.xp); return `<div class="xp-row"><span class="lv-badge">Lv ${lv.L}</span><div class="xp-main"><div class="xp-name">${lv.name}</div><div class="xp-bar"><i style="width:${Math.max(4, lv.pct)}%"></i></div></div><span class="xp-num">${lv.cur}/${lv.need} XP</span></div>`; })()}<p class="hero-tip">${['Small steps every day beat last-minute cramming.', 'Wrong answers are free lessons. Read the why.', 'Ten focused minutes today is a win.', 'Explain it out loud: if you can teach it, you know it.', 'Past questions repeat ideas. Learn the idea.'][new Date().getDate() % 5]}</p></div>
    <div class="stack-md">${newBanner}<div><input type="search" id="homeSearch" aria-label="Search topics" placeholder="Search topics, e.g. K-map, Taylor, pointers" autocomplete="off" style="width:100%;min-height:48px;padding:10px 14px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);" /><div id="searchRes" class="stack-sm" style="margin-top:8px;"></div></div>${cont}
      <div><h2 class="h3" style="margin-bottom:10px;">Your 200-level courses</h2><div class="course-grid-2x2">${grid}</div></div>
      <button type="button" class="ledger-strip row-between" style="cursor:pointer;width:100%;text-align:left;" data-go="11-tutor">
        <div><div class="h3">Stuck on something?</div><div class="muted" style="font-size:14px;">Ask the AI tutor anything about your courses</div></div>
        <span class="btn btn-secondary" style="min-height:40px;padding:6px 12px;">Ask</span></button><button type="button" class="ledger-strip row-between" style="cursor:pointer;width:100%;text-align:left;" data-go="17-lab">
        <div><div class="h3">Code Lab</div><div class="muted" style="font-size:14px;">Write and run C, C++ or Java right here</div></div>
        <span class="btn btn-secondary" style="min-height:40px;padding:6px 12px;">Run</span></button><div class="home-art">${(window.ACE_ART || {}).study || ''}<p>Study together. Share Ace200 with your coursemates.</p></div></div>`);
  wireGo(el);
  $$('[data-open-course]', el).forEach(b => b.onclick = () => openCourse(b.dataset.openCourse));
  $$('[data-topic]', el).forEach(b => b.onclick = () => openTopic(findTopic(b.dataset.topic)));  const ab = $('#addNewBtn', el); if (ab) ab.onclick = () => { S.courses = ['CSC203', 'COS201', 'IFT211', 'MTH201'].filter(c => S.courses.includes(c) || missing.includes(c)); S.seenNew = 1; save(); T('new_courses_added', { courses: missing.join(',') }); RENDER['03-home'](); };
  const hb = $('#hideNewBtn', el); if (hb) hb.onclick = () => { S.seenNew = 1; save(); RENDER['03-home'](); };
  const hs = $('#homeSearch', el), sr = $('#searchRes', el);
  if (hs) hs.oninput = () => {
    const q = hs.value.trim();
    if (q.length < 2) { sr.innerHTML = ''; return; }
    const res = searchTopics(q);
    sr.innerHTML = res.length ? res.map(r => `<div class="ledger-strip" style="padding:10px 12px;"><div class="row-between"><span class="sticker sticker--course">${r.c}</span><button type="button" class="btn btn-secondary" style="min-height:36px;padding:4px 10px;font-size:13px;" data-sr="${r.t.id}" data-ss="0">Open</button></div><div class="h3" style="margin-top:6px;">${esc(r.t.title)}</div>${r.steps.map(s => `<button type="button" class="chip" style="margin:6px 6px 0 0;text-align:left;" data-sr="${r.t.id}" data-ss="${s.i}">Step ${s.i + 1}: ${esc(s.title.replace(/<[^>]+>/g, ''))}</button>`).join('')}</div>`).join('') : `<div class="ledger-strip" style="font-size:14px;">No lesson matches "${esc(q)}" yet. <button type="button" class="chip" data-go="11-tutor">Ask the tutor</button></div>`;
    wireGo(sr);
    $$('[data-sr]', sr).forEach(b => b.onclick = () => { T('search_open', { topic: b.dataset.sr }); jumpStep = +b.dataset.ss; openTopic(findTopic(b.dataset.sr)); });
  };
};
/* ---------- search ---------- */
let _sidx = null;
function searchTopics(q) {
  if (!_sidx) {
    _sidx = [];
    const strip = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').toLowerCase();
    for (const c in COURSES) COURSES[c].topics.forEach(t => {
      const L = LESSONS[t.id]; if (!t.ready || !L) return;
      _sidx.push({ c, t, tl: (t.title + ' ' + (t.sub || '')).toLowerCase(), steps: L.steps.map((s, i) => ({ i, title: s.title, tl: String(s.title).toLowerCase(), bl: strip(s.html) + ' ' + (s.callouts || []).map(x => strip(x[2])).join(' ') })) });
    });
  }
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  const out = [];
  _sidx.forEach(it => {
    if (!S.courses.includes(it.c)) return;
    let best = [], tscore = 0;
    toks.forEach(k => { if (it.tl.includes(k)) tscore += 5; });
    it.steps.forEach(s => {
      let sc = 0, all = true;
      toks.forEach(k => { const inT = s.tl.includes(k), inB = s.bl.includes(k) || it.tl.includes(k); if (inT) sc += 3; else if (inB) sc += 1; else all = false; });
      if (all && sc) best.push({ i: s.i, title: s.title, sc });
    });
    if (!best.length && tscore < 5 * toks.length) return;
    best.sort((x, y) => y.sc - x.sc);
    out.push({ c: it.c, t: it.t, steps: best.slice(0, 3).sort((x, y) => x.i - y.i), score: tscore + (best[0] ? best[0].sc : 0) });
  });
  return out.sort((x, y) => y.score - x.score).slice(0, 6);
}
const findTopic = id => { for (const c in COURSES) { const t = COURSES[c].topics.find(x => x.id === id); if (t) return t; } };

/* ---------- course ---------- */
RENDER['04-course'] = function () {
  const c = ctx.course; if (!c) return go('03-home');
  const C = COURSES[c], pct = coursePct(c), qn = courseQs(c).length;
  const LBL = { strong: ['Strong', 'status-strong', 'Strong · Completed', 'background:var(--lagoon-bg);color:var(--lagoon-fg);'], progress: ['Active', 'status-progress', 'In progress', 'background:var(--brand-ember-tint);color:var(--brand-ember);'], needs: ['Needs work', 'status-needs', 'Needs work', ''], new: ['New', '', 'New · Ready to start', ''], soon: ['Soon', 'is-locked', 'Lessons on the way', ''] };
  const path = C.topics.map((t, i) => {
    const st = topicStatus(t), L = LBL[st], s = strength(t.id);
    const sub = st === 'progress' ? 'In progress · Step ' + Math.min(((S.progress[t.id] || {}).step || 0) + 1, LESSONS[t.id].steps.length) + ' of ' + LESSONS[t.id].steps.length : st === 'needs' ? 'Needs work · ' + s + '% right lately' : st === 'strong' ? 'Strong · ' + s + '%' : L[2];
    const cls = st === 'needs' ? 'sticker sticker--diff' : st === 'new' || st === 'soon' ? 'sticker sticker--skill' : 'sticker';
    return `<button type="button" class="topic-step ${L[1]}" ${t.ready ? `data-topic="${t.id}"` : 'disabled'}><span class="step-num">${i + 1}</span><div style="flex:1;text-align:left;"><div class="h3">${esc(t.title)}</div><div class="muted" style="font-size:14px;">${sub}</div></div><span class="${cls}" style="${L[3]}">${L[0]}</span></button>`;
  }).join('');
  const el = setScreen('04-course', `
    <div class="row-between"><button type="button" class="icon-btn" data-go="03-home" aria-label="Back to Home">${BACK}</button><span class="sticker sticker--course">${c}</span><span class="mono" style="font-weight:700;">${pct}% mastered</span></div>
    <div class="sheet-panel"><h1 class="h1">${C.name}</h1><p class="muted" style="margin-top:4px;">${C.topics.length} topics · LASUSTECH 200-level syllabus</p><div class="progress-track" style="margin-top:12px;"><div class="progress-fill" style="width:${pct}%;"></div></div></div>
    <div class="topic-path">${path}</div>
    <div class="mt-auto stack-sm">${c === 'COS201' ? `<button type="button" class="btn btn-secondary btn-full" data-go="17-lab">Open Code Lab (C / C++)</button>` : ''}${pastQs(c).length ? `<button type="button" class="btn btn-secondary btn-full" id="pastBtn">Past exam questions (${pastQs(c).length})</button>` : ''}${qn >= 3 ? `<button type="button" class="btn btn-secondary btn-full" id="practiceCourseBtn">Practise ${c}</button><button type="button" class="btn btn-primary btn-full" id="mockBtn">Take a mock exam</button>` : '<p class="muted" style="text-align:center;font-size:14px;">Practice and mock exams unlock as lessons for this course arrive.</p>'}</div>`, c);
  wireGo(el);
  $$('[data-topic]', el).forEach(b => b.onclick = () => openTopic(findTopic(b.dataset.topic)));
  const pb = $('#practiceCourseBtn', el); if (pb) pb.onclick = () => startPractice({ course: c });
  const mb = $('#mockBtn', el); if (mb) mb.onclick = () => startExam(c);
  const pq = $('#pastBtn', el); if (pq) pq.onclick = () => go('16-past');
};

/* ---------- past questions ---------- */
function pastQs(c) { return (window.ACE_PAST || []).filter(p => p.course === c); }

/* ===== Code Lab ===== */
const LAB_LANGS = { c: 'C', cpp: 'C++', java: 'Java' };
const LAB_STARTERS = {
  c: [
    ['Hello World', '#include <stdio.h>\n\nint main() {\n    printf("Hello, Ace200!\\n");\n    return 0;\n}\n', ''],
    ['Read numbers (scanf)', '#include <stdio.h>\n\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("Sum = %d\\n", a + b);\n    return 0;\n}\n', '12 30'],
    ['Factorial (recursion)', '#include <stdio.h>\n\nlong fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nint main() {\n    int n;\n    scanf("%d", &n);\n    printf("%d! = %ld\\n", n, fact(n));\n    return 0;\n}\n', '5'],
    ['Bubble sort', '#include <stdio.h>\n\nint main() {\n    int a[] = {5, 2, 9, 1, 7}, n = 5, i, j, t;\n    for (i = 0; i < n - 1; i++)\n        for (j = 0; j < n - 1 - i; j++)\n            if (a[j] > a[j + 1]) { t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }\n    for (i = 0; i < n; i++) printf("%d ", a[i]);\n    printf("\\n");\n    return 0;\n}\n', '']
  ],
  cpp: [
    ['Hello World', '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Ace200!" << endl;\n    return 0;\n}\n', ''],
    ['Read numbers (cin)', '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << "Sum = " << a + b << endl;\n    return 0;\n}\n', '12 30'],
    ['Factorial (recursion)', '#include <iostream>\nusing namespace std;\n\nlong long fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nint main() {\n    int n;\n    cin >> n;\n    cout << n << "! = " << fact(n) << endl;\n    return 0;\n}\n', '5'],
    ['Bubble sort (array)', '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {5, 2, 9, 1, 7}, n = 5;\n    for (int i = 0; i < n - 1; i++)\n        for (int j = 0; j < n - 1 - i; j++)\n            if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);\n    for (int i = 0; i < n; i++) cout << a[i] << " ";\n    cout << endl;\n    return 0;\n}\n', ''],
    ['Class: Student', '#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Student {\nprivate:\n    string name;\n    int score;\npublic:\n    Student(string n, int s) : name(n), score(s) {}\n    void show() { cout << name << " scored " << score << endl; }\n};\n\nint main() {\n    Student s("Ada", 85);\n    s.show();\n    return 0;\n}\n', ''],
    ['Inheritance + polymorphism', '#include <iostream>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual double area() { return 0; }\n    virtual ~Shape() {}\n};\nclass Circle : public Shape {\n    double r;\npublic:\n    Circle(double r) : r(r) {}\n    double area() { return 3.14159 * r * r; }\n};\nclass Rect : public Shape {\n    double w, h;\npublic:\n    Rect(double w, double h) : w(w), h(h) {}\n    double area() { return w * h; }\n};\n\nint main() {\n    Shape* list[2] = { new Circle(2), new Rect(3, 4) };\n    for (int i = 0; i < 2; i++) { cout << list[i]->area() << endl; delete list[i]; }\n    return 0;\n}\n', ''],
    ['vector and string', '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    vector<int> v = {3, 1, 4, 1, 5};\n    int sum = 0;\n    for (int x : v) sum += x;\n    string s = "Ace";\n    s += "200";\n    cout << s << " sum=" << sum << " size=" << v.size() << endl;\n    return 0;\n}\n', ''],
    ['Exception handling', '#include <iostream>\nusing namespace std;\n\nint main() {\n    try {\n        int a = 10, b = 0;\n        if (b == 0) throw runtime_error("Division by zero");\n        cout << a / b << endl;\n    } catch (exception& e) {\n        cout << "Caught: " << e.what() << endl;\n    }\n    return 0;\n}\n', '']
  ],
  java: [
    ['Hello World', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Ace200!");\n    }\n}\n', ''],
    ['Class and object', 'public class Main {\n    static class Student {\n        private String name;\n        Student(String name) { this.name = name; }\n        void hello() { System.out.println("Hi, I am " + name); }\n    }\n    public static void main(String[] args) {\n        new Student("Ada").hello();\n    }\n}\n', ''],
    ['Inheritance + polymorphism', 'public class Main {\n    static class Animal { String speak() { return "..."; } }\n    static class Dog extends Animal { String speak() { return "Woof"; } }\n    static class Cat extends Animal { String speak() { return "Meow"; } }\n    public static void main(String[] args) {\n        Animal[] a = { new Dog(), new Cat() };\n        for (Animal x : a) System.out.println(x.speak());\n    }\n}\n', '']
  ]
};

const SN = '¦'; // cursor marker inside snippet bodies
const LAB_SNIPS = {
  c: [['main', 'int main() {\n    ¦\n    return 0;\n}'], ['inc', '#include <stdio.h>\n'], ['printf', 'printf("¦\\n");'], ['scanf', 'scanf("%d", &¦);'],
    ['for', 'for (int i = 0; i < ¦; i++) {\n    \n}'], ['while', 'while (¦) {\n    \n}'], ['do', 'do {\n    ¦\n} while ();'], ['if', 'if (¦) {\n    \n}'], ['ifelse', 'if (¦) {\n    \n} else {\n    \n}'],
    ['switch', 'switch (¦) {\n    case 1:\n        break;\n    default:\n        break;\n}'], ['func', 'int ¦(int a, int b) {\n    return a + b;\n}'], ['struct', 'struct ¦ {\n    int id;\n};'], ['array', 'int a[] = {¦};'], ['return', 'return 0;']],
  cpp: [['main', 'int main() {\n    ¦\n    return 0;\n}'], ['inc', '#include <iostream>\nusing namespace std;\n'], ['include', '#include <¦>'], ['cout', 'cout << ¦ << endl;'], ['cin', 'cin >> ¦;'], ['getline', 'getline(cin, ¦);'],
    ['for', 'for (int i = 0; i < ¦; i++) {\n    \n}'], ['foreach', 'for (auto x : ¦) {\n    \n}'], ['while', 'while (¦) {\n    \n}'], ['do', 'do {\n    ¦\n} while ();'], ['if', 'if (¦) {\n    \n}'], ['ifelse', 'if (¦) {\n    \n} else {\n    \n}'],
    ['switch', 'switch (¦) {\n    case 1:\n        break;\n    default:\n        break;\n}'], ['func', 'int ¦(int a, int b) {\n    return a + b;\n}'], ['class', 'class ¦ {\nprivate:\n    int x;\npublic:\n    // constructor\n    () {}\n};'],
    ['derived', 'class ¦ : public Base {\npublic:\n    \n};'], ['virtual', 'virtual void ¦() {}'], ['struct', 'struct ¦ {\n    int id;\n};'], ['vector', 'vector<int> ¦;'], ['string', 'string ¦;'], ['try', 'try {\n    ¦\n} catch (exception& e) {\n    cout << e.what() << endl;\n}'],
    ['throw', 'throw runtime_error("¦");'], ['ifstream', 'ifstream in("¦.txt");\nif (!in) { cout << "Cannot open file"; return 1; }'], ['ofstream', 'ofstream out("¦.txt");'], ['array', 'int a[] = {¦};'], ['return', 'return 0;']],
  java: [['main', 'public class Main {\n    public static void main(String[] args) {\n        ¦\n    }\n}'], ['sout', 'System.out.println(¦);'], ['scanner', 'Scanner sc = new Scanner(System.in);\nint n = sc.nextInt();'],
    ['for', 'for (int i = 0; i < ¦; i++) {\n    \n}'], ['foreach', 'for (int x : ¦) {\n    \n}'], ['while', 'while (¦) {\n    \n}'], ['if', 'if (¦) {\n    \n}'], ['ifelse', 'if (¦) {\n    \n} else {\n    \n}'],
    ['class', 'static class ¦ {\n    private int x;\n    \n}'], ['extends', 'static class ¦ extends Base {\n    \n}'], ['try', 'try {\n    ¦\n} catch (Exception e) {\n    System.out.println(e.getMessage());\n}'], ['array', 'int[] a = {¦};'], ['method', 'static int ¦(int a, int b) {\n    return a + b;\n}']]
};

/* "Run in Code Lab" buttons on code blocks */
function labPrepare(code) {
  const t = code.replace(/ /g, ' ').trim();
  if (!t || /:-|\bdef\s|\bprint\(|^\/\/\s*Prolog|^SELECT\b/im.test(t)) return null;
  if (!/[;{}]|#include|\b(cout|cin|printf|scanf|int|void|class)\b/.test(t)) return null;
  const hasMain = /\bmain\s*\(/.test(t);
  if (/public\s+static\s+void\s+main|System\.out\./.test(t)) {
    if (hasMain) return { lang: 'java', code: t };
    return { lang: 'java', code: 'public class Main {\n    public static void main(String[] args) {\n' + t.split('\n').map(l => '        ' + l).join('\n') + '\n    }\n}\n' };
  }
  const isC = /\b(printf|scanf|strcpy|strcmp|strlen|strcat)\b/.test(t) && !/\b(cout|cin|class|string\s|vector|using\s+namespace)\b/.test(t);
  const lang = isC ? 'c' : 'cpp';
  if (hasMain) return { lang, code: t + '\n' };
  const head = isC ? '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n' : '#include <bits/stdc++.h>\nusing namespace std;\n\n';
  const defs = /^(class|struct|template|typedef|enum)\b/m.test(t) || /^[A-Za-z_][\w:<>,\s\*&]*\s+\**[A-Za-z_]\w*\s*\([^;{]*\)\s*(const\s*)?\{/m.test(t);
  if (defs) {
    const ls = t.split('\n'); let end = -1; ls.forEach((l, k) => { if (/^\}\s*;?\s*$/.test(l)) end = k; });
    const tail = end >= 0 ? ls.slice(end + 1).filter(l => l.trim()) : [];
    const top = end >= 0 ? ls.slice(0, end + 1).join('\n') : t;
    return { lang, code: head + top + '\n\nint main() {\n' + (tail.length ? tail.map(l => '    ' + l.trim()).join('\n') : '    ') + '\n    return 0;\n}\n' };
  }
  return { lang, code: head + 'int main() {\n' + t.split('\n').map(l => '    ' + l).join('\n') + '\n    return 0;\n}\n' };
}
function addRunButtons(root) {
  $$('pre', root).forEach(pre => {
    if (pre.dataset.rb) return; pre.dataset.rb = 1;
    const r = labPrepare(pre.textContent); if (!r) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-secondary run-lab'; b.textContent = 'Run in Code Lab';
    b.onclick = () => { T('run_in_lab', { lang: r.lang, from: cur }); openLab(r.lang, r.code, ''); };
    pre.after(b);
  });
}
function labState() { S.lab = Object.assign({ lang: 'cpp', code: {}, input: '' }, S.lab || {}); S.lab.code = S.lab.code || {}; return S.lab; }
function openLab(lang, code, input) {
  const L = labState();
  if (LAB_LANGS[lang]) L.lang = lang;
  if (code != null) { L.code[L.lang] = code; if (input != null) L.input = input; }
  save(); go('17-lab');
}
RENDER['17-lab'] = function () {
  const L = labState(), lang = LAB_LANGS[L.lang] ? L.lang : 'cpp';
  if (L.code[lang] == null) L.code[lang] = LAB_STARTERS[lang][0][1];
  const chips = Object.keys(LAB_LANGS).map(k => `<button type="button" class="lab-chip${k === lang ? ' is-on' : ''}" data-lang="${k}">${LAB_LANGS[k]}</button>`).join('');
  const opts = LAB_STARTERS[lang].map((s, i) => `<option value="${i}">${esc(s[0])}</option>`).join('');
  const el = setScreen('17-lab', `
    <div class="row-between"><button type="button" class="icon-btn" data-go="${ctx.course ? '04-course' : '03-home'}" aria-label="Back">${BACK}</button><span class="sticker sticker--course">Code Lab</span><span></span></div>
    <h1 class="h1">Code Lab</h1>
    <div class="lab-bar"><div class="lab-chips">${chips}</div><select id="labStart" aria-label="Starter programs"><option value="">Starter programs…</option>${opts}</select></div>
    <div class="lab-editor"><pre class="lab-gutter" id="labGut" aria-hidden="true"></pre><textarea id="labCode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code editor"></textarea></div>
    <div class="lab-sug" id="labSug" aria-label="Code suggestions"></div>
    <div class="lab-syms">${['Tab', '{', '}', '(', ')', '[', ']', ';', '"', "'", '<', '>', '#', '&', '*', '=', '!', '|'].map(s => `<button type="button" data-sym="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <details class="lab-in"${L.input ? ' open' : ''}><summary>Input for your program (what the user types)</summary><textarea id="labIn" spellcheck="false" rows="3" placeholder="e.g. 12 30">${esc(L.input || '')}</textarea></details>
    <div class="row" style="gap:10px;"><button type="button" class="btn btn-primary" id="labRun" style="flex:1;">Run</button><button type="button" class="btn btn-secondary" id="labReset">Reset</button></div>
    <div class="lab-out" id="labOut" aria-live="polite"><div class="muted">Output appears here.</div></div>
    <p class="muted" style="font-size:12.5px;text-align:center;">Needs internet to run. Your code is saved on this device.</p>`, ctx.course || null);
  wireGo(el);
  const ta = $('#labCode', el), gut = $('#labGut', el), inp = $('#labIn', el), out = $('#labOut', el), run = $('#labRun', el);
  ta.value = L.code[lang];
  const lines = () => { const n = ta.value.split('\n').length; let s = ''; for (let i = 1; i <= n; i++) s += i + '\n'; gut.textContent = s; gut.scrollTop = ta.scrollTop; };
  const persist = () => { L.code[lang] = ta.value; L.input = inp.value; save(); };
  const ins = t => { const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText(t, a, b, 'end'); ta.focus(); lines(); persist(); };
  lines();
  const sug = $('#labSug', el), snips = LAB_SNIPS[lang] || [];
  let sugList = [], sugWord = '';
  const curWord = () => { const p = ta.selectionStart, m = ta.value.slice(0, p).match(/[A-Za-z#_]+$/); return m ? m[0] : ''; };
  const showSug = () => {
    const w = curWord().toLowerCase(); sugWord = w;
    sugList = w.length >= 1 ? snips.filter(s => s[0].startsWith(w) && s[0] !== w || s[0] === w && s[1].length > w.length + 2).slice(0, 6) : [];
    sug.innerHTML = sugList.map((s, i) => `<button type="button" data-si="${i}"><b>${esc(s[0])}</b><span>${esc(s[1].replace(SN, '').split('\n')[0].slice(0, 22))}</span></button>`).join('');
    sug.classList.toggle('is-on', sugList.length > 0);
  };
  const useSug = i => {
    const s = sugList[i]; if (!s) return;
    const p = ta.selectionStart, w = curWord(), ls = ta.value.lastIndexOf('\n', p - 1) + 1, ind = (ta.value.slice(ls, p).match(/^\s*/) || [''])[0];
    let body = s[1].split('\n').map((l, k) => k ? ind + l : l).join('\n'); const at = body.indexOf(SN); body = body.replace(SN, '');
    ta.setRangeText(body, p - w.length, p, 'end'); if (at >= 0) { const pos = p - w.length + at; ta.setSelectionRange(pos, pos); }
    ta.focus(); lines(); persist(); showSug(); T('code_suggest', { lang, trigger: s[0] });
  };
  sug.addEventListener('mousedown', e => e.preventDefault());
  sug.addEventListener('click', e => { const b = e.target.closest('[data-si]'); if (b) useSug(+b.dataset.si); });
  ta.addEventListener('keyup', showSug); ta.addEventListener('click', showSug);
  ta.addEventListener('input', () => { lines(); persist(); showSug(); });
  ta.addEventListener('scroll', () => { gut.scrollTop = ta.scrollTop; });
  inp.addEventListener('input', persist);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); if (sugList.length) useSug(0); else ins('    '); }
    else if (e.key === 'Enter') {
      const v = ta.value, p = ta.selectionStart, ls = v.lastIndexOf('\n', p - 1) + 1, cur = v.slice(ls, p), ind = (cur.match(/^\s*/) || [''])[0];
      const extra = /\{\s*$/.test(cur) ? '    ' : '';
      e.preventDefault(); ins('\n' + ind + extra);
    }
  });
  $$('[data-sym]', el).forEach(b => b.onclick = () => { const s = b.dataset.sym; ins(s === 'Tab' ? '    ' : s); });
  $$('[data-lang]', el).forEach(b => b.onclick = () => { persist(); L.lang = b.dataset.lang; save(); RENDER['17-lab'](); });
  $('#labStart', el).onchange = e => {
    if (e.target.value === '') return; const s = LAB_STARTERS[lang][+e.target.value];
    ta.value = s[1]; inp.value = s[2] || ''; if (s[2]) $('.lab-in', el).open = true; lines(); persist(); out.innerHTML = '<div class="muted">Press Run to see the output.</div>'; e.target.value = '';
  };
  $('#labReset', el).onclick = () => { ta.value = LAB_STARTERS[lang][0][1]; inp.value = ''; lines(); persist(); out.innerHTML = '<div class="muted">Output appears here.</div>'; };
  run.onclick = async () => {
    persist();
    if (!navigator.onLine) { out.innerHTML = '<div class="lab-err">You are offline. Connect to the internet to run code.</div>'; return; }
    run.disabled = true; run.textContent = 'Running…'; out.innerHTML = '<div class="muted">Compiling and running…</div>';
    let ok = false;
    try {
      const go1 = () => fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, code: ta.value, input: inp.value }) });
      let r = await go1();
      if (r.status === 502 || r.status === 504) { out.innerHTML = '<div class="muted">Trying another compiler…</div>'; await new Promise(z => setTimeout(z, 1500)); r = await go1(); }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) out.innerHTML = `<div class="lab-err">${esc(j.error || 'Could not run your code. Try again.')}</div>`;
      else {
        ok = !!j.ok;
        out.innerHTML = `<div class="lab-status ${ok ? 'is-ok' : 'is-bad'}">${ok ? 'Ran successfully' : 'Error'}${j.time ? ' · ' + esc(String(j.time)) : ''}</div>` +
          (j.stdout ? `<pre class="lab-stdout">${esc(j.stdout)}</pre>` : '') + (j.stderr ? `<pre class="lab-stderr">${esc(j.stderr)}</pre>` : '') +
          (!j.stdout && !j.stderr ? '<div class="muted">(no output)</div>' : '');
        if (ok) awardXP && awardXP(2, 'Ran code');
      }
    } catch (e) { out.innerHTML = '<div class="lab-err">Could not reach the compiler. Check your connection.</div>'; }
    T('code_run', { lang, ok });
    run.disabled = false; run.textContent = 'Run';
  };
};

RENDER['16-past'] = function () {
  const c = ctx.course; if (!c) return go('03-home');
  const list = pastQs(c), papers = [...new Set(list.map(p => p.paper))];
  const body = papers.map(pp => `<h2 class="h3" style="margin-top:8px;">${pp} exam</h2>` + list.filter(p => p.paper === pp).map(p => {
    const t = findTopic(p.topic), rel = t && t.ready ? `<button type="button" class="btn btn-secondary" data-rel="${p.topic}" style="margin-top:10px;">Learn this: ${esc(t.title)}</button>` : '', askb = `<button type="button" class="btn btn-secondary" data-askpast="${p.id}" style="margin-top:10px;">Ask tutor about this question</button>`;
    return `<details class="pq" data-pid="${p.id}"><summary><span class="mono" style="font-weight:700;">${esc(p.n)}</span> <span class="muted" style="font-size:12px;">${p.marks} marks</span><div style="margin-top:4px;">${p.q}</div></summary><div class="pq-ans"><div class="mono" style="font-size:12px;font-weight:700;margin:8px 0;">MODEL ANSWER</div>${p.a}${askb}${rel}</div></details>`;
  }).join('')).join('');
  const el = setScreen('16-past', `<div class="row-between"><button type="button" class="icon-btn" data-go="04-course" aria-label="Back">${BACK}</button><span class="sticker sticker--course">${c}</span><span></span></div><h1 class="h1">Past exam questions</h1><p class="muted">Try each one first, then open the model answer. Lecturers repeat topics, so learn the idea, not just the answer.</p>${body}`, c);
  wireGo(el);
  addRunButtons(el);
  $$('[data-askpast]', el).forEach(b => b.onclick = () => {
    const p = pastQs(c).find(x => x.id === b.dataset.askpast); if (!p) return;
    const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return (d.innerText || d.textContent || '').replace(/\s+/g, ' ').trim(); };
    tutorPage = { course: c, past: true, topic: 'Past question ' + p.n + ' (' + p.paper + ')', n: 0, of: 0, title: plain(p.q).slice(0, 80), text: ('QUESTION: ' + plain(p.q).slice(0, 450) + ' MODEL ANSWER: ' + plain(p.a)).slice(0, 1550) };
    T('tutor_from_past', { course: c, question: p.id });
    go('11-tutor');
  });
  $$('[data-rel]', el).forEach(b => b.onclick = () => { T('past_to_lesson', { topic: b.dataset.rel }); openTopic(findTopic(b.dataset.rel)); });
  $$('details.pq', el).forEach(d => d.addEventListener('toggle', () => { if (d.open) T('past_question_open', { course: c, question: d.dataset.pid }); }));
};

/* ---------- lesson ---------- */
let altOn = false;
RENDER['05-lesson'] = function () {
  const t = ctx.topic, c = ctx.course, L = LESSONS[t.id]; if (!L) return go('04-course');
  const p = S.progress[t.id] = S.progress[t.id] || { step: 0 };
  const i = Math.min(jumpStep != null ? jumpStep : (p.step || 0), L.steps.length - 1), st = L.steps[i], last = i === L.steps.length - 1; jumpStep = null;
  altOn = false;
  const dots = L.steps.map((_, k) => `<span style="width:${k === i ? 24 : 14}px;height:6px;border-radius:4px;background:${k < i ? 'var(--' + COURSES[c].theme + '-solid)' : k === i ? 'var(--brand-ember)' : 'var(--border-subtle)'};"></span>`).join('');
  const calls = (st.callouts || []).map(([k, ttl, body]) => `<div class="callout callout--${k}"><div class="callout-title">${ttl}</div><p style="font-size:15px;">${body}</p></div>`).join('');
  const el = setScreen('05-lesson', `
    <div class="row-between"><button type="button" class="icon-btn" data-go="04-course" aria-label="Back to course">${BACK}</button>
      <div style="text-align:center;"><div class="mono" style="font-size:13px;font-weight:700;">${esc(L.title)}</div><div class="muted mono" style="font-size:12px;">Step ${i + 1} of ${L.steps.length}</div></div>
      <button type="button" class="btn btn-secondary" style="min-height:44px;padding:6px 10px;font-size:13px;" id="askStep">Ask tutor</button></div>
    <div class="row-gap" style="justify-content:center;" aria-label="Step dots">${dots}</div>
    <div class="stack-md"><div class="stack-sm"><h1 class="h2">${st.title}</h1><div id="lessonCopy" class="stack-sm">${st.html}</div></div>${calls}
      <div id="demoSlot"></div>
      <button type="button" class="btn btn-secondary" id="explainDiffBtn">Explain differently</button></div>
    <div class="mt-auto row-gap"><button type="button" class="btn btn-secondary" id="lessonPrevBtn" ${i === 0 ? 'disabled' : ''}>Back</button>
      <button type="button" class="btn btn-primary" style="flex:1;" id="lessonNextBtn">${last ? 'Check yourself' : 'Next step'}</button></div>`, c);
  wireGo(el);
  if (window.ACE_VIS) ACE_VIS.mount($('#lessonCopy', el));
  const ask = $('#askStep', el);
  if (ask) ask.onclick = () => {
    const txt = ($('#lessonCopy', el).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1500);
    tutorPage = { course: c, topic: t.title, n: i + 1, of: L.steps.length, title: st.title, text: txt };
    T('tutor_from_lesson', { course: c, topic: t.id, step: i + 1 });
    go('11-tutor');
  };
  addRunButtons($('#lessonCopy', el));
  if (st.demo) (DEMOS[st.demo] || (window.ACE_DEMOS || {})[st.demo] || (() => { }))($('#demoSlot', el));
  $('#explainDiffBtn', el).onclick = e => { altOn = !altOn; $('#lessonCopy', el).innerHTML = altOn ? '<p>' + st.alt + '</p>' : st.html; addRunButtons($('#lessonCopy', el)); e.target.textContent = altOn ? 'Show the first version' : 'Explain differently'; };
  $('#lessonPrevBtn', el).onclick = () => { p.step = Math.max(0, i - 1); save(); RENDER['05-lesson'](); $('#screenScroll').scrollTop = 0; };
  $('#lessonNextBtn', el).onclick = () => {
    markActive();
    T(last ? 'lesson_complete' : 'lesson_step', { course: ctx.course, topic: t.id, step: i + 1, steps: L.steps.length });
    if (!last && (p.xpMax || 0) < i + 1) { p.xpMax = i + 1; awardXP(5, 'Step done'); }
    if (last && !p.xpDone) { p.xpDone = true; awardXP(20, 'Lesson complete'); confetti(70); }
    if (!last) { p.step = Math.max(p.step || 0, i + 1); p.step = i + 1; save(); RENDER['05-lesson'](); $('#screenScroll').scrollTop = 0; }
    else { p.step = L.steps.length - 1; p.done = true; save(); startPractice({ topic: t.id }); }
  };
};

/* ---------- interactive demos ---------- */
function bitRow(weights, onChange, startBits) {
  const wrap = document.createElement('div'); wrap.className = 'bit-row';
  const bits = startBits.slice();
  const draw = () => {
    wrap.innerHTML = '';
    weights.forEach((w, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bit-btn'; b.setAttribute('aria-pressed', bits[i] ? 'true' : 'false');
      b.setAttribute('aria-label', 'Bit worth ' + w + ', now ' + bits[i]);
      b.innerHTML = `<span class="mono" style="font-size:20px;font-weight:700;">${bits[i]}</span><span class="mono" style="font-size:12px;">${w > 0 ? '+' + w : w}</span>`;
      b.onclick = () => { bits[i] = bits[i] ? 0 : 1; draw(); onChange(bits); };
      wrap.appendChild(b);
    });
  };
  draw(); onChange(bits); return wrap;
}
const DEMOS = {
  parity(slot) {
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">TRY A NUMBER \u00b7 EXAMPLES SUGGEST, PROOFS PROVE</span><input type="number" id="pN" value="6" style="min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/><div class="mono" id="pO" style="font-size:14px;line-height:1.9;"></div></div>';
    const upd = () => {
      const n = parseInt($('#pN', slot).value, 10);
      if (isNaN(n)) { $('#pO', slot).textContent = 'Enter a whole number.'; return; }
      const ev = n % 2 === 0, k = Math.floor(n / 2);
      $('#pO', slot).innerHTML = `${n} is <b>${ev ? 'even' : 'odd'}</b>: ${n} = 2\u00b7${k}${ev ? '' : ' + 1'}<br>n\u00b2 = ${n * n} is <b>${(n * n) % 2 === 0 ? 'even' : 'odd'}</b><br>Every example agrees, but only the algebra (2k)\u00b2 = 2(2k\u00b2) covers all n.`;
    };
    $('#pN', slot).oninput = upd; upd();
  },
  access(slot) {
    const items = { 's.name': ['public member', 'OK: name is public.'], 's.age': ['private member', 'Compile error: age is private.'], 's.getAge()': ['public getter', 'OK: the getter is public and returns age.'], 's.setAge(20)': ['public setter', 'OK: the setter is public and changes age safely.'] };
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">class Student { public: name; getAge(); setAge(); private: age; }</span><div class="chip-row" id="qC"></div><div class="mono" id="qO" style="font-size:14px;line-height:1.9;"></div></div>';
    let cur = 's.name';
    const draw = () => {
      $('#qC', slot).innerHTML = Object.keys(items).map(k => `<button type="button" class="chip ${k === cur ? 'is-selected' : ''}" data-k="${k}">${k}</button>`).join('');
      $$('#qC .chip', slot).forEach(b => b.onclick = () => { cur = b.dataset.k; draw(); });
      $('#qO', slot).innerHTML = `<b>${cur}</b> (${items[cur][0]})<br>${items[cur][1]}`;
    };
    draw();
  },
  seq(slot) {
    const defs = { 'Arithmetic (3, d=4)': n => Array.from({ length: n }, (_, i) => 3 + 4 * i), 'Geometric (2, r=3)': n => Array.from({ length: n }, (_, i) => 2 * 3 ** i), 'Fibonacci': n => { const f = [1, 1]; while (f.length < n) f.push(f[f.length - 1] + f[f.length - 2]); return f.slice(0, n); } };
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">PICK A SEQUENCE \u00b7 FIRST 7 TERMS</span><div class="chip-row" id="qC"></div><div class="mono" id="qO" style="font-size:14px;line-height:1.9;"></div></div>';
    let cur = Object.keys(defs)[0];
    const draw = () => {
      $('#qC', slot).innerHTML = Object.keys(defs).map(k => `<button type="button" class="chip ${k === cur ? 'is-selected' : ''}" data-k="${k}">${k}</button>`).join('');
      $$('#qC .chip', slot).forEach(b => b.onclick = () => { cur = b.dataset.k; draw(); });
      const t = defs[cur](7);
      $('#qO', slot).innerHTML = `Terms: <b>${t.join(', ')}</b><br>Sum of the 7: <b>${t.reduce((a, b) => a + b, 0)}</b>`;
    };
    draw();
  },
  fact(slot) {
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">fact(n) \u00b7 TYPE n (0\u20138)</span><input type="number" id="fN" value="4" min="0" max="8" style="min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/><div class="mono" id="fO" style="font-size:14px;line-height:1.9;"></div></div>';
    const upd = () => {
      const n = parseInt($('#fN', slot).value, 10);
      if (isNaN(n) || n < 0 || n > 8) { $('#fO', slot).textContent = 'Use a whole number from 0 to 8.'; return; }
      const rows = []; for (let k = n; k >= 1; k--) rows.push('&nbsp;'.repeat(2 * (n - k)) + (k > 1 ? `fact(${k}) = ${k} \u00d7 fact(${k - 1})` : 'fact(1) = 1 \u2190 base case'));
      if (n === 0) rows.push('fact(0) = 1 \u2190 base case');
      let r = 1; for (let k = 2; k <= n; k++) r *= k;
      $('#fO', slot).innerHTML = rows.join('<br>') + `<br><strong>Result: ${r}</strong> \u00b7 ${Math.max(n, 1)} call${n > 1 ? 's' : ''}`;
    };
    $('#fN', slot).oninput = upd; upd();
  },
  sets(slot) {
    const A = [1, 2, 3, 4], B = [3, 4, 5, 6], ops = { 'A \u222a B': () => [...new Set([...A, ...B])].sort(), 'A \u2229 B': () => A.filter(x => B.includes(x)), 'A \u2212 B': () => A.filter(x => !B.includes(x)), 'B \u2212 A': () => B.filter(x => !A.includes(x)) };
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">A = {1, 2, 3, 4} \u00b7 B = {3, 4, 5, 6}</span><div class="chip-row" id="sC"></div><div class="mono" id="sO" style="font-size:14px;line-height:1.9;"></div></div>';
    let cur = 'A \u222a B';
    const draw = () => {
      $('#sC', slot).innerHTML = Object.keys(ops).map(k => `<button type="button" class="chip ${k === cur ? 'is-selected' : ''}" data-k="${k}">${k}</button>`).join('');
      $$('#sC .chip', slot).forEach(b => b.onclick = () => { cur = b.dataset.k; draw(); });
      const r = ops[cur](), inter = A.filter(x => B.includes(x)).length;
      $('#sO', slot).innerHTML = `${cur} = <b>{${r.join(', ') || '\u2205'}}</b><br>Size = <b>${r.length}</b><br>Check: |A| + |B| \u2212 |A \u2229 B| = ${A.length} + ${B.length} \u2212 ${inter} = <b>${A.length + B.length - inter}</b> = |A \u222a B|`;
    };
    draw();
  },
  arr(slot) {
    const a = [4, 8, 15, 16, 23];
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">int a[5] = {4, 8, 15, 16, 23}</span><div class="bit-row" id="aR"></div><input type="number" id="aI" value="2" aria-label="index" style="min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/><div class="mono" id="aO" style="font-size:14px;line-height:1.9;"></div></div>';
    const upd = () => {
      const i = parseInt($('#aI', slot).value, 10);
      $('#aR', slot).innerHTML = a.map((v, k) => `<div class="bit-btn" aria-pressed="${k === i}"><span class="mono" style="font-size:18px;font-weight:700;">${v}</span><span class="mono" style="font-size:12px;">[${k}]</span></div>`).join('');
      $('#aO', slot).innerHTML = isNaN(i) ? 'Type an index.' : (i >= 0 && i < 5) ? `a[${i}] = <b>${a[i]}</b>` : `a[${i}] is <b>out of bounds</b>. Valid indexes: 0 to 4. This is undefined behaviour.`;
    };
    $('#aI', slot).oninput = upd; upd();
  },
  quant(slot) {
    const dom = [1, 2, 3, 4, 5], P = { 'x > 2': x => x > 2, 'x is even': x => x % 2 === 0, 'x < 6': x => x < 6 };
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">DOMAIN {1, 2, 3, 4, 5} \u00b7 PICK P(x)</span><div class="chip-row" id="qC"></div><div class="mono" id="qO" style="font-size:14px;line-height:1.9;"></div></div>';
    let cur = 'x > 2';
    const draw = () => {
      $('#qC', slot).innerHTML = Object.keys(P).map(k => `<button type="button" class="chip ${k === cur ? 'is-selected' : ''}" data-k="${k}">${k}</button>`).join('');
      $$('#qC .chip', slot).forEach(b => b.onclick = () => { cur = b.dataset.k; draw(); });
      const t = dom.filter(P[cur]), f = dom.filter(x => !P[cur](x));
      $('#qO', slot).innerHTML = `True for: <b>${t.join(', ') || 'none'}</b><br>False for: <b>${f.join(', ') || 'none'}</b><br>\u2200x P(x) = <b>${f.length === 0 ? 'True' : 'False'}</b>${f.length ? ' (counterexample ' + f[0] + ')' : ''}<br>\u2203x P(x) = <b>${t.length ? 'True' : 'False'}</b>`;
    };
    draw();
  },
  loop(slot) {
    const inp = (id, v) => `<input type="number" id="${id}" value="${v}" style="flex:1;min-width:0;min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/>`;
    slot.innerHTML = `<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">for (int i = START; i &lt; END; i += STEP)</span><div class="row-gap">${inp('lS', 0)}${inp('lE', 5)}${inp('lT', 1)}</div><div class="mono" id="lO" style="font-size:14px;line-height:1.9;"></div></div>`;
    const upd = () => {
      const s = parseInt($('#lS', slot).value, 10), e = parseInt($('#lE', slot).value, 10), t = parseInt($('#lT', slot).value, 10);
      if ([s, e, t].some(isNaN) || t < 1) { $('#lO', slot).textContent = 'Use whole numbers. STEP must be at least 1.'; return; }
      const v = []; for (let i = s; i < e && v.length < 30; i += t) v.push(i);
      $('#lO', slot).innerHTML = `i takes: <b>${v.join(', ') || 'no values (body never runs)'}</b><br>Body runs <b>${v.length}</b> time${v.length === 1 ? '' : 's'}`;
    };
    ['lS', 'lE', 'lT'].forEach(id => $('#' + id, slot).oninput = upd); upd();
  },
  intdiv(slot) {
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">TRY IT \u00b7 TWO INT VALUES</span><div class="row-gap"><input type="number" id="dA" value="7" aria-label="a" style="flex:1;min-width:0;min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/><input type="number" id="dB" value="2" aria-label="b" style="flex:1;min-width:0;min-height:48px;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/></div><div class="mono" id="dO" style="font-size:14px;line-height:1.9;"></div></div>';
    const upd = () => {
      const a = parseInt($('#dA', slot).value, 10), b = parseInt($('#dB', slot).value, 10);
      $('#dO', slot).innerHTML = (isNaN(a) || isNaN(b) || b === 0) ? 'Enter whole numbers. b cannot be 0.' : `a / b = <b>${Math.trunc(a / b)}</b> &nbsp;(int division)<br>a % b = <b>${a % b}</b> &nbsp;(remainder)<br>(double)a / b = <b>${+(a / b).toFixed(4)}</b>`;
    };
    $('#dA', slot).oninput = upd; $('#dB', slot).oninput = upd; upd();
  },
  truth(slot) {
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">LIVE DEMO \u00b7 TAP p AND q</span><div class="bit-row" id="tRow"></div><div class="mono" id="tOut" style="font-size:14px;line-height:1.9;"></div></div>';
    const v = { p: 1, q: 0 }, T = x => x ? 'T' : 'F';
    const draw = () => {
      const row = $('#tRow', slot); row.innerHTML = '';
      ['p', 'q'].forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bit-btn'; b.setAttribute('aria-pressed', v[k] ? 'true' : 'false'); b.innerHTML = `<span class="mono" style="font-size:20px;font-weight:700;">${T(v[k])}</span><span class="mono" style="font-size:12px;">${k}</span>`; b.onclick = () => { v[k] = v[k] ? 0 : 1; draw(); }; row.appendChild(b); });
      const p = v.p, q = v.q;
      $('#tOut', slot).innerHTML = `\u00acp = <b>${T(!p)}</b> &nbsp; \u00acq = <b>${T(!q)}</b><br>p \u2227 q = <b>${T(p && q)}</b> &nbsp; p \u2228 q = <b>${T(p || q)}</b><br>p \u2192 q = <b>${T(!p || q)}</b> &nbsp; p \u2194 q = <b>${T(p === q)}</b>`;
    };
    draw();
  },
  bits8(slot) {
    const w = [128, 64, 32, 16, 8, 4, 2, 1];
    slot.innerHTML = '<div class="demo-box"><div class="row-between"><span class="mono" style="font-weight:700;font-size:14px;">LIVE DEMO · TAP BITS</span><span class="sticker sticker--course" id="dRes"></span></div><div id="dRow"></div><p class="muted mono" style="font-size:13px;" id="dEq"></p></div>';
    $('#dRow', slot).appendChild(bitRow(w, bits => {
      const on = w.filter((_, i) => bits[i]);
      $('#dRes', slot).textContent = 'Decimal: ' + on.reduce((a, b) => a + b, 0);
      $('#dEq', slot).textContent = on.length ? on.join(' + ') + ' = ' + on.reduce((a, b) => a + b, 0) : 'All off = 0';
    }, [0, 0, 0, 0, 1, 1, 0, 1]));
  },
  tc4(slot) {
    const w = [-8, 4, 2, 1];
    slot.innerHTML = '<div class="demo-box"><div class="row-between"><span class="mono" style="font-weight:700;font-size:14px;">LIVE DEMO · TAP BITS</span><span class="sticker sticker--course" id="dRes"></span></div><div id="dRow"></div><p class="muted mono" style="font-size:13px;" id="dEq"></p></div>';
    $('#dRow', slot).appendChild(bitRow(w, bits => {
      let sum = 0; const terms = [];
      w.forEach((x, i) => { sum += bits[i] ? x : 0; terms.push(bits[i] ? (x > 0 ? '+' + x : String(x)) : '0'); });
      $('#dRes', slot).textContent = 'Decimal: ' + sum; $('#dEq', slot).textContent = terms.join(' ') + ' = ' + sum;
    }, [1, 0, 1, 1]));
  },
  nibble(slot) {
    const w = [8, 4, 2, 1];
    slot.innerHTML = '<div class="demo-box"><div class="row-between"><span class="mono" style="font-weight:700;font-size:14px;">LIVE DEMO · ONE NIBBLE = ONE HEX DIGIT</span><span class="sticker sticker--course" id="dRes"></span></div><div id="dRow"></div><p class="muted mono" style="font-size:13px;" id="dEq"></p></div>';
    $('#dRow', slot).appendChild(bitRow(w, bits => {
      const v = w.reduce((a, x, i) => a + (bits[i] ? x : 0), 0);
      $('#dRes', slot).textContent = 'Hex: ' + v.toString(16).toUpperCase();
      $('#dEq', slot).textContent = bits.join('') + '₂ = ' + v + ' = ' + v.toString(16).toUpperCase() + '₁₆';
    }, [1, 0, 1, 0]));
  },
  dec2bin(slot) {
    slot.innerHTML = '<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">TRY IT · TYPE A NUMBER (0–255)</span><input type="number" inputmode="numeric" min="0" max="255" value="25" id="dIn" aria-label="Decimal number" style="min-height:48px;padding:10px 14px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:var(--font-mono);font-size:18px;"/><div class="mono" id="dOut" style="font-size:14px;line-height:1.8;"></div></div>';
    const upd = () => {
      let n = parseInt($('#dIn', slot).value, 10); if (isNaN(n) || n < 0 || n > 255) { $('#dOut', slot).textContent = 'Enter a whole number from 0 to 255.'; return; }
      const rows = []; let x = n; if (x === 0) rows.push('0 ÷ 2 = 0 r0');
      while (x > 0) { rows.push(`${x} ÷ 2 = ${Math.floor(x / 2)} r<b>${x % 2}</b>`); x = Math.floor(x / 2); }
      $('#dOut', slot).innerHTML = rows.join('<br>') + `<br><strong>Read bottom-up: ${n.toString(2)}</strong>`;
    };
    $('#dIn', slot).oninput = upd; upd();
  }
};

/* ---------- practice ---------- */
const ses = { running: false, qs: [], i: 0, res: [], course: null, topic: null, before: {}, checked: false, pick: null, conf: null };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function prepQ(q) { const idx = shuffle(q.opts.map((_, i) => i)); return Object.assign({}, q, { order: idx }); }
function startPractice(o) {
  let pool;
  if (o.topic) pool = topicQs(o.topic);
  else if (o.course) pool = courseQs(o.course);
  else pool = QS.filter(q => S.courses.includes(q.course));
  if (o.only) pool = pool.filter(q => o.only.includes(q.id));
  if (!pool.length) { go('06-practice'); return; }
  // weakest first: questions never seen or last wrong come first
  const score = q => { const a = S.attempts.filter(x => x.qid === q.id); return a.length ? (a[a.length - 1].ok ? 1 : 0) : 0.5; };
  pool = shuffle(pool).sort((a, b) => score(a) - score(b)).slice(0, 5);
  ses.running = true; ses.qs = shuffle(pool).map(prepQ); ses.i = 0; ses.res = []; ses.course = o.course || (o.topic ? Object.keys(COURSES).find(c => COURSES[c].topics.some(t => t.id === o.topic)) : null) || pool[0].course;
  ses.before = {}; new Set(pool.map(q => q.topic)).forEach(t => ses.before[t] = strength(t));
  ses.checked = false; ses.pick = null; ses.conf = null;
  go('06-practice');
}
RENDER['06-practice'] = function () {
  if (!ses.running) {
    const withQ = S.courses.filter(c => courseQs(c).length);
    const el = setScreen('06-practice', `<h1 class="h1">Practice</h1>${withQ.length ? `<p class="muted">Five questions, picked from your weakest spots first.</p><button type="button" class="btn btn-primary btn-full" id="startMixed">Start a practice set</button><h2 class="h3" style="margin-top:8px;">Or choose a course</h2>${withQ.map(c => `<button type="button" class="course-card ${theme(c)}" data-pc="${c}"><div class="row-between"><div class="row-gap">${mark(c)}<div><div class="mono" style="font-weight:700;">${c}</div><div class="muted" style="font-size:13px;">${courseQs(c).length} questions ready</div></div></div><span class="sticker sticker--skill">Go</span></div></button>`).join('')}` : `<div class="empty-art">${(window.ACE_ART||{}).empty||''}</div><div class="ledger-strip"><strong>No questions yet</strong><p class="muted" style="font-size:14px;">Practice questions for your courses are on the way. Start with a lesson on Home.</p></div>`}`);
    const sm = $('#startMixed', el); if (sm) sm.onclick = () => startPractice({});
    $$('[data-pc]', el).forEach(b => b.onclick = () => startPractice({ course: b.dataset.pc }));
    return;
  }
  const q = ses.qs[ses.i], c = q.course;
  const opts = q.order.map((oi, k) => `<button type="button" class="option-btn" data-oi="${oi}"><span class="option-key">${'ABCD'[k]}</span><span class="mono">${esc(q.opts[oi])}</span></button>`).join('');
  const el = setScreen('06-practice', `
    <div class="row-between"><button type="button" class="icon-btn" id="exitPractice" aria-label="Exit practice">${CLOSE}</button>
      <div class="row-gap"><span class="sticker sticker--course">${c}</span><span class="sticker sticker--skill">${q.skill}</span><span class="sticker sticker--diff">${q.diff}</span></div></div>
    <div class="stack-sm"><span class="mono muted" style="font-size:13px;">QUESTION ${ses.i + 1} OF ${ses.qs.length}</span><h1 class="h2 q-body">${q.q}</h1></div>
    <div class="stack-sm" id="practiceOptions">${opts}</div>
    <div class="stack-sm"><div style="font-weight:700;font-size:15px;">How sure are you?</div><div class="chip-row" id="confidenceRow">${['Guessing', 'Fairly sure', 'Very sure'].map(x => `<button type="button" class="chip" data-conf="${x}">${x}</button>`).join('')}</div></div>
    <div id="practiceFeedback"></div>
    <div class="mt-auto"><button type="button" id="checkPracticeBtn" class="btn btn-primary btn-full" disabled>Check</button></div>`, c);
  ses.pick = null; ses.conf = null; ses.checked = false;
  const chk = $('#checkPracticeBtn', el), sync = () => chk.disabled = !(ses.pick !== null && ses.conf);
  $$('.option-btn', el).forEach(b => b.onclick = () => { if (ses.checked) return; $$('.option-btn', el).forEach(x => x.classList.remove('is-selected')); b.classList.add('is-selected'); ses.pick = +b.dataset.oi; sync(); });
  $$('.chip', el).forEach(b => b.onclick = () => { if (ses.checked) return; $$('.chip', el).forEach(x => x.classList.remove('is-selected')); b.classList.add('is-selected'); ses.conf = b.dataset.conf; sync(); });
  $('#exitPractice', el).onclick = () => { ses.running = false; go(ctx.course ? '04-course' : '03-home'); };
  chk.onclick = () => {
    ses.checked = true; chk.disabled = true;
    const ok = ses.pick === q.answer, lastQ = ses.i === ses.qs.length - 1;
    $$('.option-btn', el).forEach(b => { b.disabled = true; if (+b.dataset.oi === q.answer) b.classList.add('is-correct'); });
    if (!ok) $$('.option-btn', el).find(b => +b.dataset.oi === ses.pick).classList.add('is-wrong');
    S.attempts.push({ qid: q.id, topic: q.topic, course: q.course, ok, conf: ses.conf, tag: ok ? '' : q.tags[ses.pick], ts: Date.now() });
    S.attempts = S.attempts.slice(-600); ses.res.push({ qid: q.id, ok, conf: ses.conf }); save();
    awardXP(ok ? (ses.conf === 'Very sure' ? 15 : 10) : 2, ok ? 'Correct' : 'Good try');
    T('question_answered', { course: q.course, topic: q.topic, correct: ok, confidence: ses.conf });
    const body = ok ? q.why[q.answer] : q.why[ses.pick] + '<br><br><strong>Right answer:</strong> ' + esc(q.opts[q.answer]) + '. ' + q.why[q.answer].replace(/^Correct\.\s*/, '');
    $('#practiceFeedback', el).innerHTML = `<div class="feedback-panel ${ok ? 'feedback-panel--correct' : 'feedback-panel--wrong'}"><div class="feedback-head">${ok ? CHECK + '<span>Spot on (' + ses.conf + ')</span>' : WARN + '<span>Not quite</span>'}</div><p>${body}</p><button type="button" class="btn btn-primary" id="nextQ">${lastQ ? 'See result' : 'Next question'}</button></div>`;
    $('#nextQ', el).onclick = () => { if (lastQ) { markActive(); const rr = ses.res.filter(x => x.ok).length; ses.bonus = 15 + (rr === ses.res.length ? 10 : 0); T('practice_complete', { course: ctx.course, score: rr, total: ses.res.length }); awardXP(ses.bonus, rr === ses.res.length ? 'Perfect set!' : 'Set complete'); ses.running = false; go('07-practice-result'); } else { ses.i++; RENDER['06-practice'](); $('#screenScroll').scrollTop = 0; } };
    $('#nextQ', el).scrollIntoView({ block: 'nearest' });
  };
};
RENDER['07-practice-result'] = function () {
  const r = ses.res, n = r.length || 1, right = r.filter(x => x.ok).length, pct = Math.round(100 * right / n), c = ses.course || 'CSC203';
  const moved = Object.keys(ses.before).map(t => { const a = ses.before[t], b = strength(t), tp = findTopic(t); return `<div class="row-between"><span>${esc(tp.title)}</span><span class="sticker" style="${b >= (a === null ? 0 : a) ? 'background:var(--lagoon-bg);color:var(--lagoon-fg);' : 'background:var(--sun-bg);color:var(--sun-fg);'}">${a === null ? 'New → ' + b + '%' : (b - a >= 0 ? '+' : '') + (b - a) + '% → ' + b + '%'}</span></div>`; }).join('');
  const sure = r.filter(x => !x.ok && x.conf === 'Very sure').length, s = streakInfo();
  const wrongIds = r.filter(x => !x.ok).map(x => x.qid);
  const el = setScreen('07-practice-result', `
    <div class="sheet-panel row-between" style="border-left:8px solid var(--lagoon-solid);"><div><span class="sticker" style="background:var(--lagoon-bg);color:var(--lagoon-fg);">PRACTICE COMPLETE</span><h1 class="h1" style="margin-top:6px;">${right} of ${r.length} right</h1><p class="muted">${pct >= 80 ? 'Strong session.' : pct >= 50 ? 'Getting there. Review the ones you missed.' : 'Tough set. That is what practice is for.'}</p></div><div class="mono" style="font-size:32px;font-weight:800;color:var(--lagoon-solid);">${pct}%</div></div>
    <div class="ledger-strip row-between" style="background:var(--streak-bg);border-left-color:var(--streak-red);"><div class="row-gap">${flame(24)}<div><div style="font-weight:700;color:var(--streak-text);">Today’s flame is lit!</div><div style="font-size:14px;color:var(--streak-text);">${s.n}-day streak</div></div></div></div>
    <div class="ledger-strip xp-strip"><span class="lv-badge">+${r.reduce((t, x) => t + (x.ok ? (x.conf === 'Very sure' ? 15 : 10) : 2), 0) + (ses.bonus || 0)}</span><div><strong>XP earned this set</strong><div class="muted" style="font-size:13px;">Level ${lvInfo(S.xp).L} · ${lvInfo(S.xp).name}</div></div></div>
    <div class="sheet-panel stack-sm"><h2 class="h3">Topics that moved</h2>${moved}</div>
    ${sure ? `<div class="callout callout--watch"><div class="callout-title">Focus area found</div><p style="font-size:15px;">You missed ${sure} question${sure > 1 ? 's' : ''} marked <strong>Very sure</strong>. That is a blind spot worth fixing first.</p></div>` : ''}
    <div class="mt-auto stack-sm"><button type="button" class="btn btn-primary btn-full" id="contBtn">Continue course</button>
      <div class="row-gap">${wrongIds.length ? '<button type="button" class="btn btn-secondary" style="flex:1;" id="retryBtn">Retry wrong ones</button>' : '<button type="button" class="btn btn-secondary" style="flex:1;" id="againBtn">Practise more</button>'}<button type="button" class="btn btn-secondary" style="flex:1;" data-go="10-progress">Go to Progress</button></div></div>`, c);
  wireGo(el);
  if (pct >= 60) confetti(pct === 100 ? 130 : 70);
  $('#contBtn', el).onclick = () => { ctx.course = c; go('04-course'); };
  const rb = $('#retryBtn', el); if (rb) rb.onclick = () => startPractice({ course: c, only: wrongIds });
  const ab = $('#againBtn', el); if (ab) ab.onclick = () => startPractice({ course: c });
};

/* ---------- mock exam ---------- */
const exam = { qs: [], cur: 0, ans: [], flags: [], secs: 0, timer: null, course: null, done: false };
function startExam(c) {
  const pool = shuffle(courseQs(c)).slice(0, 10).map(prepQ);
  exam.qs = pool; exam.cur = 0; exam.ans = pool.map(() => null); exam.flags = pool.map(() => false); exam.secs = pool.length * 90; exam.course = c; exam.done = false;
  clearInterval(exam.timer); exam.timer = setInterval(() => { if (exam.done) return; exam.secs--; const t = $('#examTimer'); if (t) t.textContent = fmt(exam.secs); if (exam.secs <= 0) finishExam(); }, 1000);
  go('08-mock-exam');
}
const fmt = s => String(Math.floor(Math.max(s, 0) / 60)).padStart(2, '0') + ':' + String(Math.max(s, 0) % 60).padStart(2, '0');
RENDER['08-mock-exam'] = function () {
  const n = exam.qs.length, q = exam.qs[exam.cur], c = exam.course;
  const opts = q.order.map((oi, k) => `<button type="button" class="option-btn ${exam.ans[exam.cur] === oi ? 'is-selected' : ''}" data-oi="${oi}"><span class="option-key">${'ABCD'[k]}</span><span class="mono">${esc(q.opts[oi])}</span></button>`).join('');
  const pal = exam.qs.map((_, i) => `<button type="button" class="pal-btn${i === exam.cur ? ' is-current' : ''}${exam.ans[i] !== null ? ' is-answered' : ''}${exam.flags[i] ? ' is-flagged' : ''}" data-p="${i}">${i + 1}</button>`).join('');
  const el = setScreen('08-mock-exam', `
    <div class="row-between"><span class="sticker sticker--course">${c} MOCK</span><span class="mono" id="examTimer" style="font-weight:700;background:var(--ink-primary);color:var(--ink-inverse);padding:6px 10px;border-radius:6px;">${fmt(exam.secs)}</span><button type="button" class="btn btn-secondary" style="min-height:40px;padding:6px 12px;font-size:14px;" id="openSubmitModal">Submit</button></div>
    <div class="sheet-panel stack-sm"><div class="row-between"><span class="mono" style="font-weight:700;">Question ${exam.cur + 1} of ${n}</span><button type="button" class="chip ${exam.flags[exam.cur] ? 'is-selected' : ''}" id="flagQBtn" style="min-height:36px;padding:4px 12px;">${exam.flags[exam.cur] ? 'Flagged' : 'Flag for review'}</button></div><h1 class="h2 q-body">${q.q}</h1></div>
    <div class="stack-sm">${opts}</div>
    <div class="sheet-panel stack-sm"><div class="mono" style="font-size:12px;font-weight:700;">QUESTION PALETTE</div><div class="palette-grid">${pal}</div></div>
    <div class="mt-auto row-gap" style="padding-bottom:8px;"><button type="button" class="btn btn-secondary" id="examPrevBtn" style="flex:1;" ${exam.cur === 0 ? 'disabled' : ''}>Previous</button><button type="button" class="btn btn-primary" id="examNextBtn" style="flex:1;" ${exam.cur === n - 1 ? 'disabled' : ''}>Next</button></div>`, c);
  $$('.option-btn', el).forEach(b => b.onclick = () => { exam.ans[exam.cur] = +b.dataset.oi; RENDER['08-mock-exam'](); });
  $$('.pal-btn', el).forEach(b => b.onclick = () => { exam.cur = +b.dataset.p; RENDER['08-mock-exam'](); });
  $('#flagQBtn', el).onclick = () => { exam.flags[exam.cur] = !exam.flags[exam.cur]; RENDER['08-mock-exam'](); };
  $('#examPrevBtn', el).onclick = () => { exam.cur--; RENDER['08-mock-exam'](); };
  $('#examNextBtn', el).onclick = () => { exam.cur++; RENDER['08-mock-exam'](); };
  $('#openSubmitModal', el).onclick = () => { const un = exam.ans.filter(a => a === null).length; $('#modalMsg').textContent = `You have answered ${n - un} of ${n} questions.` + (un ? ` ${un} left blank.` : ''); $('#submitModal').classList.add('is-open'); };
};
$('#cancelSubmitBtn').onclick = () => $('#submitModal').classList.remove('is-open');
$('#confirmSubmitBtn').onclick = () => { $('#submitModal').classList.remove('is-open'); finishExam(); };
function finishExam() {
  if (exam.done) return; exam.done = true; clearInterval(exam.timer);
  exam.qs.forEach((q, i) => { if (exam.ans[i] !== null) S.attempts.push({ qid: q.id, topic: q.topic, course: q.course, ok: exam.ans[i] === q.answer, conf: null, tag: exam.ans[i] === q.answer ? '' : q.tags[exam.ans[i]], ts: Date.now() }); });
  S.attempts = S.attempts.slice(-600); markActive(); save(); { const cc = exam.qs.filter((q, i) => exam.ans[i] === q.answer).length; awardXP(20 + 2 * cc, 'Exam done'); T('exam_complete', { course: ctx.course, score: cc, total: exam.qs.length }); } go('09-exam-result');
}
RENDER['09-exam-result'] = function () {
  const n = exam.qs.length, right = exam.qs.filter((q, i) => exam.ans[i] === q.answer).length, pct = Math.round(100 * right / (n || 1)), c = exam.course;
  const by = {}; exam.qs.forEach((q, i) => { const b = by[q.topic] = by[q.topic] || { r: 0, t: 0 }; b.t++; if (exam.ans[i] === q.answer) b.r++; });
  const rows = Object.keys(by).map(t => { const b = by[t], p = Math.round(100 * b.r / b.t); return `<div class="row-between"><span>${esc(findTopic(t).title)}</span><span class="mono" style="font-weight:700;color:var(--${p >= 70 ? 'lagoon' : 'sun'}-solid);">${b.r}/${b.t} (${p}%)</span></div>`; }).join('<hr class="divider" />');
  const miss = exam.qs.map((q, i) => ({ q, a: exam.ans[i] })).filter(x => x.a !== x.q.answer);
  const missHtml = miss.map(x => `<div class="callout callout--watch"><div class="callout-title">${x.a === null ? 'Not answered' : 'Missed'}</div><p style="font-size:15px;"><strong>${x.q.q}</strong><br>${x.a === null ? '' : 'You picked ' + esc(x.q.opts[x.a]) + '. ' + x.q.why[x.a] + '<br>'}<strong>Answer:</strong> ${esc(x.q.opts[x.q.answer])}. ${x.q.why[x.q.answer].replace(/^Correct\.\s*/, '')}</p></div>`).join('');
  const el = setScreen('09-exam-result', `
    <div class="sheet-panel"><span class="sticker sticker--course">${c} EXAM RESULT</span><h1 class="h1" style="margin-top:6px;">${right} / ${n} (${pct}%)</h1><p class="muted mono" style="font-size:13px;">Time used: ${fmt(n * 90 - exam.secs)}</p></div>
    <div class="sheet-panel stack-sm"><h2 class="h3">Score by topic</h2>${rows}</div>
    ${missHtml}
    <div class="mt-auto stack-sm"><button type="button" class="btn btn-primary btn-full" id="exPractice">Practise what you missed</button><button type="button" class="btn btn-secondary btn-full" id="exCourse">Back to course</button></div>`, c);
  $('#exPractice', el).onclick = () => startPractice({ course: c, only: miss.map(x => x.q.id).length ? miss.map(x => x.q.id) : undefined });
  $('#exCourse', el).onclick = () => { ctx.course = c; go('04-course'); };
};

/* ---------- progress ---------- */
let ptab = null;
RENDER['10-progress'] = function () {
  const s = streakInfo(), tabs = S.courses.length ? S.courses : Object.keys(COURSES);
  if (!ptab || !tabs.includes(ptab)) ptab = tabs[0];
  const t0 = new Date(), dow = (t0.getDay() + 6) % 7, names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], tk = dayKey();
  const week = names.map((nm, i) => { const k = addDays(tk, i - dow), done = S.days.includes(k); return `<div class="day-pill ${done ? 'is-done' : ''} ${k === tk && !done ? 'is-today' : ''}">${nm}</div>`; }).join('');
  const title = s.litToday ? s.n + ' day streak · Lit!' : s.n > 0 ? s.n + ' day streak' : s.out ? 'Flame went out' : 'No streak yet';
  const sub = s.litToday ? 'Today is done. See you tomorrow.' : s.n > 0 ? 'Finish 1 step or question to keep your flame lit today.' : s.out ? 'You missed a day, and that is okay. Finish 1 step to relight.' : 'Finish 1 lesson step or practice question to light your flame.';
  const bars = COURSES[ptab].topics.filter(t => t.ready).map(t => { const v = strength(t.id); return `<div class="row-between"><span>${esc(t.title)}</span><span class="mono">${v === null ? '–' : v + '%'}</span></div><div class="progress-track"><div class="progress-fill ${v >= 70 ? 'progress-fill--lagoon' : ''}" style="width:${v || 0}%;"></div></div>`; }).join('') || '<p class="muted">Lessons for this course are on the way.</p>';
  const soon = COURSES[ptab].topics.filter(t => !t.ready).length;
  const w = weakest(ptab), errs = topErrors();
  const el = setScreen('10-progress', `
    <h1 class="h1">Your progress</h1>
    <div class="sheet-panel stack-sm"><div class="row-gap">${flame(28, s.n === 0 && !s.litToday)}<div><div class="h2">${title}</div><div class="muted" style="font-size:14px;">${sub}</div></div></div><div class="week-strip">${week}</div></div>
    <div class="chip-row" role="tablist">${tabs.map(c => `<button type="button" class="chip ${c === ptab ? 'is-selected' : ''}" data-ptab="${c}">${c}</button>`).join('')}</div>
    <div class="sheet-panel stack-sm">${bars}${soon ? `<p class="muted" style="font-size:13px;">${soon} more topic${soon > 1 ? 's' : ''} coming soon.</p>` : ''}</div>
    <div class="row-gap" style="align-items:stretch;"><div class="sheet-panel stack-sm" style="flex:1;background:var(--sun-bg);"><div class="mono" style="font-size:12px;font-weight:700;color:var(--sun-fg);">SURE BUT WRONG</div><div class="h1" style="color:var(--sun-fg);">${blindSpots()}</div><p style="font-size:14px;color:var(--sun-fg);">Blind spots</p></div>
      <div class="sheet-panel stack-sm" style="flex:1.5;"><div class="mono" style="font-size:12px;font-weight:700;">FOCUS AREA</div>${w ? `<div class="h3">${esc(w.t.title)}</div><button type="button" class="btn btn-primary" style="min-height:42px;padding:8px 12px;" id="focusBtn">Practise this now</button>` : '<div class="muted" style="font-size:14px;">Answer a few practice questions and your weakest topic shows up here.</div>'}</div></div>
    ${errs.length ? `<div class="sheet-panel stack-sm"><h2 class="h3">Mistakes you repeat</h2>${errs.map(([t, k]) => `<div class="row-between"><span>${esc(t.replace(/-/g, ' '))}</span><span class="mono">×${k}</span></div>`).join('')}</div>` : ''}`);
  $$('[data-ptab]', el).forEach(b => b.onclick = () => { ptab = b.dataset.ptab; RENDER['10-progress'](); });
  const fb = $('#focusBtn', el); if (fb) fb.onclick = () => startPractice({ topic: w.t.id });
};

/* ---------- tutor ---------- */
const chat = [{ r: 'ai', t: 'Which 200-level topic has you stuck? Show me your attempt and we will fix the exact step together.' }];
let online = navigator.onLine;

/* tutor reply formatting: turn LaTeX/markdown into readable text */
const SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','n':'ⁿ','i':'ⁱ','k':'ᵏ','m':'ᵐ','x':'ˣ','+':'⁺','-':'⁻','−':'⁻','(':'⁽',')':'⁾' };
const SUB = { '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','n':'ₙ','i':'ᵢ','k':'ₖ','m':'ₘ','x':'ₓ','+':'₊','-':'₋','(':'₍',')':'₎' };
function tex(s) {
  const map = { dots:'…', ldots:'…', cdots:'⋯', cdot:'·', times:'×', le:'≤', leq:'≤', ge:'≥', geq:'≥', ne:'≠', neq:'≠', to:'→', rightarrow:'→', Rightarrow:'⇒', leftrightarrow:'↔', Leftrightarrow:'⇔', land:'∧', wedge:'∧', lor:'∨', vee:'∨', neg:'¬', lnot:'¬', forall:'∀', exists:'∃', in:'∈', notin:'∉', subseteq:'⊆', subset:'⊂', cup:'∪', cap:'∩', emptyset:'∅', sum:'Σ', infty:'∞', pm:'±', div:'÷', approx:'≈', equiv:'≡', oplus:'⊕', therefore:'∴', mid:'|', pmod:'mod', bmod:'mod', quad:' ', ',':' ', ';':' ', ' ':' ', alpha:'α', beta:'β', theta:'θ', pi:'π', lambda:'λ', sigma:'σ', Sigma:'Σ' };
  s = s.replace(/\\\[|\\\]|\\\(|\\\)/g, '').replace(/\$\$/g, '').replace(/\$([^$\n]+)\$/g, '$1');
  s = s.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^}]*)\}/g, '$1');
  for (let i = 0; i < 3; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'C($1, $2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  s = s.replace(/\\([A-Za-z]+|[,; ])/g, (m, w) => map[w] !== undefined ? map[w] : w);
  const conv = (t, m) => { const c = [...t].map(ch => m[ch]); return c.every(Boolean) ? c.join('') : null; };
  s = s.replace(/\^\{([^{}]*)\}/g, (m, t) => conv(t, SUP) || '^(' + t + ')').replace(/\^([0-9nikx])/g, (m, t) => SUP[t]);
  s = s.replace(/_\{([^{}]*)\}/g, (m, t) => conv(t, SUB) || '_(' + t + ')').replace(/_([0-9nik])/g, (m, t) => SUB[t]);
  return s.replace(/[{}]/g, '').replace(/ {2,}/g, ' ');
}
function fmtReply(txt) {
  let s = esc(tex(String(txt)));
  s = s.replace(/```[a-z+]*\n?([\s\S]*?)```/g, '<pre>$1</pre>').replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/^\s*[*-] +/gm, '• ').replace(/^#{1,4} +/gm, '');
  return s.replace(/<pre>[\s\S]*?<\/pre>|\n/g, m => m === '\n' ? '<br>' : m);
}

RENDER['11-tutor'] = function () {
  const left = tutorLeft();
  const feed = chat.map(m => `<div class="bubble bubble--${m.r === 'ai' ? 'ai' : 'user'}">${m.r === 'ai' ? fmtReply(m.t) : esc(m.t).replace(/\n/g, '<br>')}</div>`).join('');
  const el = setScreen('11-tutor', `
    <div class="row-between"><h1 class="h1">Ace200 Tutor</h1><span class="sticker sticker--skill mono">Free · no limit</span></div>
    <div class="ledger-strip" style="font-size:14px;"><strong>How I help:</strong> I explain step by step so you understand why. I will not just hand out raw answers.</div>
    ${!online ? '<div class="callout callout--watch"><div class="callout-title">Tutor needs internet</div><p style="font-size:15px;">Reconnect to ask the AI tutor. Saved lessons and practice still work offline.</p></div>' : ''}
    <div class="chat-feed" id="chatFeed">${feed}</div>
    ${tutorPage ? `<div class="callout callout--example" style="margin:0 0 8px;"><div class="callout-title">${tutorPage.past ? 'Looking at this exam question with you' : 'Reading this page with you'}</div><p style="font-size:14px;margin:0 0 8px;"><strong>${esc(tutorPage.topic)}</strong> · ${tutorPage.past ? esc(tutorPage.title) : 'Step ' + tutorPage.n + ' of ' + tutorPage.of + ': ' + esc(tutorPage.title)}</p><button type="button" class="chip" id="clearPage">Stop sharing this page</button></div>${tutorPage.past ? '<div class="chip-row"><button type="button" class="chip tutor-prompt">Walk me through the answer step by step</button><button type="button" class="chip tutor-prompt">Why is this the answer?</button><button type="button" class="chip tutor-prompt">Give me a similar question to try</button></div>' : '<div class="chip-row"><button type="button" class="chip tutor-prompt">Explain this page in simpler words</button><button type="button" class="chip tutor-prompt">Give me another example</button><button type="button" class="chip tutor-prompt">Why does this work?</button></div>'}` : `<div class="chip-row"><button type="button" class="chip tutor-prompt">Why add 1 in two’s complement?</button><button type="button" class="chip tutor-prompt">Explain hex in simple words</button></div>`}
    <form class="mt-auto row-gap" id="tutorForm"><input type="text" id="tutorInput" aria-label="Ask the tutor a question" placeholder="Ask a question..." maxlength="600" style="flex:1;min-height:48px;padding:10px 14px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);" /><button type="submit" class="btn btn-primary" id="tutorSendBtn" ${!online || left <= 0 ? 'disabled' : ''}>Send</button></form>`);
  const send = async txt => {
    txt = (txt || '').trim(); if (!txt || !online || tutorLeft() <= 0) return;
    chat.push({ r: 'u', t: txt }); chat.push({ r: 'ai', t: 'Thinking…' }); S.tutor.n++; save(); RENDER['11-tutor']();
    let reply;
    T('tutor_question', { course: ctx.course || null });
    try {
      const res = await fetch('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: txt, study: tutorPage ? (tutorPage.past ? tutorPage.topic : tutorPage.topic + ', step ' + tutorPage.n + ': ' + tutorPage.title) : (ctx.topic ? (ctx.course || '') + ' ' + ctx.topic.title : ''), page: tutorPage ? tutorPage.text : '', history: chat.slice(-8, -2).map(m => ({ r: m.r, t: m.t })) }) });
      const j = await res.json(); reply = res.ok ? j.reply : (j.error || 'The tutor is unavailable right now.');
      T(res.ok ? 'tutor_answered' : 'tutor_error', { status: res.status });
      if (!res.ok) { S.tutor.n = Math.max(0, S.tutor.n - 1); save(); }
    } catch (e) { T('tutor_error', { status: 0 }); reply = 'I could not reach the tutor. Check your connection and try again.'; S.tutor.n = Math.max(0, S.tutor.n - 1); save(); }
    chat[chat.length - 1] = { r: 'ai', t: reply }; if (cur === '11-tutor') RENDER['11-tutor']();
  };
  $('#tutorForm', el).onsubmit = e => { e.preventDefault(); send($('#tutorInput', el).value); };
  $$('.tutor-prompt', el).forEach(b => b.onclick = () => send(b.textContent));
  const cp = $('#clearPage', el); if (cp) cp.onclick = () => { tutorPage = null; RENDER['11-tutor'](); };
  const f = $('#chatFeed', el); f.scrollTop = f.scrollHeight;
};

/* ---------- onboarding, settings ---------- */
const applyTheme = t => { document.documentElement.setAttribute('data-theme', t); const d = $('#darkSwitch'); if (d) d.setAttribute('aria-checked', String(t === 'dark')); const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#171412' : '#FAF5EC'; };
function initTheme() { applyTheme(S.theme || (matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); }
$('#darkSwitch').onclick = () => { S.theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(S.theme); save(); T('theme_changed', { theme: S.theme }); };
const sel = new Set();
function syncPick() {
  $$('[data-pick]').forEach(card => { const on = sel.has(card.dataset.pick); card.setAttribute('aria-pressed', String(on)); card.classList.toggle('is-selected', on); card.querySelector('.pick-state').textContent = on ? 'Picked' : 'Tap'; });
  $('#pickContinueBtn').disabled = sel.size === 0;
}
$('[data-pick]').parentElement.insertAdjacentHTML('beforebegin', '<label class="stack-sm"><span style="font-weight:700;">What should we call you?</span><input type="text" id="nameInput" maxlength="24" autocomplete="given-name" placeholder="Your first name" style="min-height:48px;padding:10px 14px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);"/></label>');
$$('[data-pick]').forEach(card => card.onclick = () => { const c = card.dataset.pick; sel.has(c) ? sel.delete(c) : sel.add(c); syncPick(); });
RENDER['02-pick-courses'] = () => { const ni = $('#nameInput'); if (ni) ni.value = S.name || ''; sel.clear(); S.courses.forEach(c => sel.add(c)); syncPick(); };
$('#pickContinueBtn').onclick = () => { S.name = ($('#nameInput').value || '').trim().slice(0, 24); S.courses = ['CSC203', 'COS201', 'IFT211', 'MTH201'].filter(c => sel.has(c)); S.onboarded = true; save(); T('onboarding_complete', { courses: S.courses.join(','), has_name: !!S.name }); go('03-home'); };
$('#startBtn').onclick = () => go('02-pick-courses');
$('#expandCreatorBtn').onclick = e => { const b = e.currentTarget, open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!open)); $('#creatorInlinePanel').style.display = open ? 'none' : 'flex'; };
(function () {
  const rb = $('#resetBtn'); if (!rb) return;
  const row = rb.closest('.row-between'); if (!row) return;
  row.insertAdjacentHTML('beforebegin', `<div class="stack-sm"><div class="row-between"><div><div class="h3">Backup and restore</div><div class="muted" style="font-size:14px;">Save your progress as a code. Paste it on a new phone to continue.</div></div><button type="button" class="btn btn-secondary" id="bkOpen" style="min-height:40px;padding:6px 12px;">Open</button></div><div id="bkPanel" style="display:none;" class="stack-sm"><textarea id="bkText" rows="4" aria-label="Backup code" style="width:100%;padding:10px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);font-family:monospace;font-size:12px;"></textarea><div class="row-gap"><button type="button" class="btn btn-secondary" id="bkMake" style="min-height:40px;">Make my code</button><button type="button" class="btn btn-secondary" id="bkCopy" style="min-height:40px;">Copy</button><button type="button" class="btn btn-primary" id="bkRestore" style="min-height:40px;">Restore from code</button></div><p class="muted" id="bkMsg" style="font-size:13px;margin:0;"></p></div></div><hr class="divider" />`);
  const msg = t => { $('#bkMsg').textContent = t; };
  $('#bkOpen').onclick = () => { const p = $('#bkPanel'); p.style.display = p.style.display === 'none' ? 'flex' : 'none'; };
  $('#bkMake').onclick = () => { try { $('#bkText').value = 'ACE1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); msg('Code ready. Copy it and keep it somewhere safe (WhatsApp to yourself works).'); } catch (e) { msg('Could not make the code.'); } };
  $('#bkCopy').onclick = async () => { const v = $('#bkText').value; if (!v) return msg('Tap "Make my code" first.'); try { await navigator.clipboard.writeText(v); msg('Copied.'); } catch (e) { $('#bkText').select(); msg('Select the text and copy it.'); } };
  $('#bkRestore').onclick = () => {
    const v = $('#bkText').value.trim();
    if (!v.startsWith('ACE1.')) return msg('Paste a code that starts with ACE1.');
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(v.slice(5)))));
      if (!o || typeof o !== 'object' || typeof o.progress !== 'object' || !Array.isArray(o.courses)) throw 0;
      if (!confirm('Replace the progress on this device with the backup?')) return;
      S = Object.assign({}, DEF, o); save(); T('backup_restored', {}); go('03-home');
    } catch (e) { msg('That code did not work. Check you pasted all of it.'); }
  };
})();
$('#resetBtn').onclick = () => { if (confirm('Clear all progress on this device?')) { const th = S.theme; S = Object.assign({}, DEF, { theme: th }); save(); ptab = null; go('01-intro'); } };

/* bottom nav */
$$('#bottomNav [data-nav]').forEach(b => b.onclick = () => {
  const id = b.dataset.nav;
  if (id === '06-practice') { ses.running = false; }
  go(id);
});
wireGo($('#screenScroll'));

/* offline banner */
function netUI() { online = navigator.onLine; $('#offlineBanner').classList.toggle('is-visible', !online); if (cur === '11-tutor') RENDER['11-tutor'](); }
addEventListener('online', netUI); addEventListener('offline', netUI);

/* boot */
initTheme();
$('#verLine').textContent = 'ACE200 v0.1 · works offline';
netUI();
const hr = hashRoute();
const start = /[?&]intro\b/.test(location.search) ? '01-intro' : S.onboarded && S.courses.length ? (hr && !['05-lesson', '06-practice', '07-practice-result', '08-mock-exam', '09-exam-result', '04-course'].includes(hr) && hr !== '01-intro' && hr !== '02-pick-courses' ? hr : '03-home') : '01-intro';
T('app_open', { returning: !!S.onboarded, xp: S.xp || 0, level: lvl(S.xp || 0), courses: (S.courses || []).length, start_screen: start, intro_forced: /[?&]intro\b/.test(location.search) });
go(start);
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || $('#updToast')) return;
    document.body.insertAdjacentHTML('beforeend', '<div id="updToast" role="status" style="position:fixed;left:12px;right:12px;bottom:84px;z-index:50;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 14px;border:2px solid var(--border-ink);border-radius:var(--radius-md);background:var(--bg-sheet);color:var(--ink-primary);box-shadow:0 4px 0 var(--border-ink);"><span style="font-size:14px;font-weight:600;">Ace200 just got an update.</span><button type="button" class="btn btn-primary" id="updBtn" style="min-height:40px;padding:6px 12px;">Refresh</button></div>');
    $('#updBtn').onclick = () => location.reload();
  });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
})();
