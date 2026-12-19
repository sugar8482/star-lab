'use strict';
const D = document, main = D.querySelector('#main'), status = D.querySelector('#status');
const KEY = 'star-lab.v1', REVIEW_CD = 4 * 3600000, GAME_CD = 2 * 3600000, REQ_WRITES = 3, GAME_HITS_PER_POWER = 5;

const seed = window.LAB_SEED || [];
const unitsMeta = window.LAB_UNITS || [];
const alchemyBank = window.LAB_ALCHEMY || [];
const confusableBank = window.LAB_CONFUSABLE || [];
const polyphoneBank = window.LAB_POLYPHONE || [];
const poemBank = window.LAB_POEMS || [];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const text = (s, n = 120) => typeof s === 'string' ? s.trim().slice(0, n) : '';
const id = r => [r.unit, r.lesson, r.ch, r.py, r.word].join('｜');
const clean = r => ({
  ch: text(r?.ch, 4), py: text(r?.py, 24), radical: text(r?.radical, 6),
  strokes: /^\d{1,2}$/.test(String(r?.strokes)) ? Number(r.strokes) : '',
  wordPy: text(r?.wordPy, 60), word: text(r?.word, 14), example: text(r?.example, 160),
  unit: text(r?.unit, 30) || '自建字库', lesson: text(r?.lesson, 40) || '未分课文', related: text(r?.related, 60)
});
const valid = r => /^\p{Script=Han}$/u.test(r.ch) && r.py && /^\p{Script=Han}{1,6}$/u.test(r.word) && r.word.includes(r.ch) && r.wordPy;

const saveDefaults = () => ({
  version: 1,
  v2MasteryMigrated: true,
  legacyStars: 0,
  custom: [],
  records: {},
  earned: [],
  firstMastered: [],
  masteryStage: {},
  reviewCount: 0,
  reviewCooldowns: {},
  gameHits: 0,
  gameCooldowns: {},
  unlocked: 0,
  practiceRewards: 0,
  lastPracticeDay: '',
  daily: 6,
  range: '',
  lesson: '',
  sound: true,
  studioKey: ''
});

function sanitize(obj) {
  const x = saveDefaults();
  if (!obj || obj.version !== 1) throw Error('备份版本不正确。');
  x.custom = Array.isArray(obj.custom) ? obj.custom.slice(0, 2000).map(clean).filter(valid) : [];
  const keys = new Set([...seed, ...x.custom].map(id));
  const seenOkChars = new Set();
  for (const [k, r] of Object.entries(obj.records || {})) {
    if (!r || typeof r !== 'object') continue;
    const num = (v, max) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;
    const rec = { ok: num(r.ok, 1e6), bad: num(r.bad, 1e6), stage: num(r.stage, 4), due: num(r.due, 9e15), last: num(r.last, 9e15), wrong: !!r.wrong };
    if (keys.has(k)) x.records[k] = rec;
    const ch = k.split('｜')[2];
    if (rec.ok > 0 && ch && /^\p{Script=Han}$/u.test(ch)) seenOkChars.add(ch);
  }
  if (Array.isArray(obj.earned)) x.earned = [...new Set(obj.earned.filter(k => typeof k === 'string' && /^\p{Script=Han}$/u.test(k)))].slice(0, 2500);
  const rawFirst = Array.isArray(obj.firstMastered) ? obj.firstMastered.filter(k => typeof k === 'string' && /^\p{Script=Han}$/u.test(k)) : [];

  if (!obj.v2MasteryMigrated) {
    // 温和迁移旧版记录：保住星星已拿到的全部历史汉字 ⭐，不降级不扣星
    x.firstMastered = [...new Set([...rawFirst, ...x.earned, ...seenOkChars])].slice(0, 2500);
    x.legacyStars = Math.max(x.firstMastered.length, x.earned.length, seenOkChars.size, Math.max(0, Math.floor(+obj.unlocked || 0)));
  } else {
    x.firstMastered = [...new Set([...rawFirst, ...x.earned])].slice(0, 2500);
    x.legacyStars = Number.isSafeInteger(obj.legacyStars) && obj.legacyStars >= 0 ? obj.legacyStars : 0;
  }
  x.v2MasteryMigrated = true;

  if (obj.masteryStage && typeof obj.masteryStage === 'object') {
    for (const [ch, v] of Object.entries(obj.masteryStage)) {
      if (/^\p{Script=Han}$/u.test(ch) && Number.isFinite(v)) {
        x.masteryStage[ch] = Math.min(REQ_WRITES, Math.max(0, Math.floor(v)));
      }
    }
  }
  x.reviewCount = Number.isSafeInteger(obj.reviewCount) && obj.reviewCount >= 0 ? obj.reviewCount : 0;
  if (obj.reviewCooldowns && typeof obj.reviewCooldowns === 'object') {
    for (const [k, ts] of Object.entries(obj.reviewCooldowns)) {
      if (Number.isFinite(ts) && ts > 0) x.reviewCooldowns[k] = Math.floor(ts);
    }
  }
  x.gameHits = Number.isSafeInteger(obj.gameHits) && obj.gameHits >= 0 ? obj.gameHits : 0;
  if (obj.gameCooldowns && typeof obj.gameCooldowns === 'object') {
    for (const [k, ts] of Object.entries(obj.gameCooldowns)) {
      if (Number.isFinite(ts) && ts > 0) x.gameCooldowns[k] = Math.floor(ts);
    }
  }
  x.unlocked = Math.min(118, Math.max(x.earned.length, x.firstMastered.length), Math.max(0, Math.floor(+obj.unlocked || 0)));
  x.practiceRewards = Number.isSafeInteger(obj.practiceRewards) && obj.practiceRewards >= 0 ? obj.practiceRewards : 0;
  x.lastPracticeDay = text(obj.lastPracticeDay, 12);
  x.daily = Math.min(20, Math.max(1, Math.floor(+obj.daily || 6)));
  x.range = text(obj.range, 30);
  x.lesson = text(obj.lesson, 40);
  x.sound = obj.sound === undefined ? true : !!obj.sound;
  x.studioKey = text(obj.studioKey, 160);
  return x;
}

let s = saveDefaults(), storageFault = false;
try {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    s = sanitize(JSON.parse(raw));
    localStorage.setItem(KEY, JSON.stringify(s));
  }
} catch { storageFault = true; }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(s)); storageFault = false; }
  catch { storageFault = true; toast('浏览器无法保存；请在家长台导出备份。'); }
}

const bank = () => [...seed, ...s.custom];
const stats = () => Object.values(s.records);
const selected = () => bank().filter(r => (!s.range || r.unit === s.range) && (!s.lesson || r.lesson === s.lesson));
const due = r => !s.records[id(r)] || s.records[id(r)].due <= Date.now();
const wrong = () => bank().filter(r => s.records[id(r)]?.wrong);
const ratio = n => Math.round(n * 100) + '%';
const button = (label, act, klass = '') => '<button class="btn ' + klass + '" ' + act + '>' + label + '</button>';
const getCharStage = ch => s.firstMastered.includes(ch) ? REQ_WRITES : Math.min(REQ_WRITES - 1, Math.max(0, Number(s.masteryStage[ch]) || 0));

const art = '<svg class="hero-art" viewBox="0 0 260 234" aria-hidden="true"><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#a9cdb5"/></pattern></defs><circle cx="136" cy="121" r="96" fill="#d9eddb"/><circle cx="136" cy="121" r="96" fill="url(#dots)"/><ellipse cx="135" cy="203" rx="94" ry="9" fill="#bdddc7"/><path d="M101 47h61m-54 1v56l-50 69q-15 22 12 22h122q27 0 12-22l-49-69V48" fill="#fffff6" stroke="#266a51" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 153q24-18 53-6t47-1l19 29q10 14-8 14H72q-18 0-8-14z" fill="#80cda8"/><path d="M111 116l-26 41" stroke="#d9eee3" stroke-width="6" stroke-linecap="round"/><g fill="#f7c875"><circle cx="100" cy="167" r="5"/><circle cx="138" cy="154" r="6"/><circle cx="116" cy="176" r="3"/><circle cx="145" cy="129" r="3"/><circle cx="167" cy="166" r="4"/></g><g fill="#dc9e62"><path d="M206 54l3 11 11 3-11 3-3 11-3-11-11-3 11-3z"/><path d="M49 86l3 8 8 3-8 3-3 8-2-8-8-3 8-3z"/></g><text x="101" y="29" fill="#527965" font-size="12" letter-spacing="3">LAB 02</text><rect x="122" y="77" width="27" height="28" rx="7" fill="#dceaf2"/><text x="130" y="97" fill="#235f4a" font-size="16">字</text></svg>';

let page = 'home', session = null, toastTimer, writer = null, parentDraft = null, voice = null, learnId = '', speechSerial = 0;

function toast(msg) {
  clearTimeout(toastTimer);
  status.textContent = msg;
  toastTimer = setTimeout(() => status.textContent = '', 3800);
}
function setPage(p) {
  page = p;
  D.querySelectorAll('nav [data-go]').forEach(b => b.getAttribute('data-go') === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  show();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
function speak(t) {
  const request = ++speechSerial;
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { toast('这台设备暂时不支持朗读。'); return; }
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    const voices = speechSynthesis.getVoices();
    voice = voices.find(v => v.localService && /^(zh-CN|zh-Hans)/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang));
    if (voice) { u.lang = voice.lang; u.voice = voice; } else { u.lang = 'zh-CN'; }
    u.rate = 0.82;
    u.onerror = () => { if (request === speechSerial) toast('朗读没有播出；可以先看拼音默写。'); };
    speechSynthesis.speak(u);
  } catch { toast('本机中文朗读不可用。'); }
}
function stopVoice() { speechSerial++; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function tone(ok) {
  if (!s.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = new AC(), o = c.createOscillator(), g = c.createGain();
    o.type = ok ? 'triangle' : 'sawtooth';
    o.frequency.setValueAtTime(ok ? 560 : 240, c.currentTime);
    if (ok) o.frequency.exponentialRampToValueAtTime(840, c.currentTime + 0.14);
    g.gain.setValueAtTime(0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.22);
    o.onended = () => c.close();
  } catch {}
}
function pickShuffle(a) { return a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
function navTitle(title, sub) {
  return '<div class="row between sectionhead"><div><h2>' + title + '</h2><p class="muted">' + sub + '</p></div>' + button('← 回实验台', 'data-go="home"', 'ghost') + '</div>';
}

function syncNavWallet() {
  const hub = window.StarElementsHub;
  if (!hub) return;
  const sum = hub.getSummary();
  const elLink = D.querySelector('#navElemLink'), rxLink = D.querySelector('#navReactorLink');
  if (elLink) elLink.textContent = '⭐ ' + sum.availableStars + ' · 元素表(' + sum.litCount + ')';
  if (rxLink) rxLink.textContent = '⚡ ' + sum.availablePower + ' · 星光小镇';
}
function readyPowerChars(avail) {
  const now = Date.now();
  return avail.filter(r => s.firstMastered.includes(r.ch) && (now - (s.reviewCooldowns[id(r)] || 0) >= REVIEW_CD));
}

// ============================================================================
// Home View (4 Energy Games + 8-Unit Grade 3 Vol.1 Dictation Map)
// ============================================================================
function home() {
  syncNavWallet();
  const allBank = bank();
  const powerReady = readyPowerChars(allBank).length;
  const sum = window.StarElementsHub
    ? window.StarElementsHub.getSummary()
    : { availableStars: s.firstMastered.length, totalStars: s.firstMastered.length, availablePower: 0, litCount: 1, grid: { isPowered: false, remainMs: 0 } };
  const gameProg = (s.gameHits || 0) % GAME_HITS_PER_POWER;
  const gridText = sum.grid?.isPowered
    ? '🔋 星光小镇供电中（余 ' + window.StarElementsHub.formatRemainTime(sum.grid.remainMs) + ' · ' + sum.grid.activeMw + ' MW）'
    : (sum.grid?.isBlackout ? '🌑 星光小镇停电啦！快玩下面游戏或复习赚 ⚡ 送电！' : '🌑 星光小镇待供电（用 ⚡ 去核电站投料点亮夜景）');

  const unitCards = unitsMeta.map(u => {
    const list = allBank.filter(r => r.unit === u.id);
    const uniqueChars = [...new Set(list.map(r => r.ch))];
    const done = uniqueChars.filter(ch => s.firstMastered.includes(ch)).length;
    const pct = uniqueChars.length ? Math.round((done / uniqueChars.length) * 100) : 0;
    return '<div class="unit-card">' +
      '<div>' +
        '<div class="unit-head">' +
          '<div class="unit-ico" style="background:' + u.bg + ';color:' + u.color + '">' + u.icon + '</div>' +
          '<div><div class="unit-title">' + esc(u.name) + '</div><div class="unit-lessons">' + esc(u.lessons) + '</div></div>' +
        '</div>' +
        '<div class="row between" style="margin-top:10px;font-size:12px;font-weight:800;color:var(--sub)"><span>已 3/3 掌握 ' + done + ' / ' + uniqueChars.length + ' 字</span><span>' + pct + '%</span></div>' +
        '<div class="progress" style="margin-top:6px"><span style="width:' + pct + '%;background:' + u.color + '"></span></div>' +
      '</div>' +
      '<div class="unit-acts">' +
        button('✍️ 拼音默写(拿⭐)', 'data-unit-write="' + esc(u.id) + '"', 'primary') +
        button('🔬 识字看笔顺', 'data-unit-learn="' + esc(u.id) + '"', 'ghost') +
      '</div>' +
    '</div>';
  }).join('');

  main.innerHTML =
    '<section class="hero"><div>' +
      '<span class="eyebrow">统编版 · 三年级上册语文</span>' +
      '<h1>汉字炼金与默写实验台</h1>' +
      '<p>⭐ <b>看拼音默写（拿 ⭐ 主线）</b>：新字独立写对 <b>3 遍</b>（🟢🟢🟢 3/3）= <b>+1 ⭐</b> 点亮/升星元素（偷看提示本遍不算）；<br>' +
      '⚡ <b>趣味游戏 & 熟字复习（专产 ⚡）</b>：选字/炼金/多音字/古诗每答对 <b>5 题 = +1 ⚡</b>，给星光小镇供电 4 小时！</p>' +
      '<div class="row">' +
        button('✍️ 今日综合默写 (拿⭐)', 'data-start="today"', 'primary') +
        button('⚡ 熟字复习充能 (' + powerReady + ')', 'data-start="power"') +
        button('🎧 听写挑战', 'data-start="listen"', 'ghost') +
      '</div>' +
    '</div>' + art + '</section>' +

    '<section class="section">' +
      '<div class="row between sectionhead"><h2>⚡ 趣味汉字充能站（不给 ⭐ · 专产 ⚡ 发电）</h2>' +
      '<span class="badge" style="background:#ECFDF5;color:#047857;border-color:#A7F3D0">⚡ 游戏蓄电 ' + gameProg + '/' + GAME_HITS_PER_POWER + '（再对 ' + (GAME_HITS_PER_POWER - gameProg) + ' 题 +1⚡）</span></div>' +
      '<div class="game-grid">' +
        '<button class="game-card" data-game="alchemy"><div class="game-ico" style="background:#EEF2FF">🧪</div><div><strong>汉字炼金台 · 偏旁合体</strong><small>像合成化学元素一样，挑对偏旁和字芯拼进词组（清/晴/请/情、熔/融）！</small><span class="game-pill">⚡ 每5题 +1电量 · 36关</span></div></button>' +
        '<button class="game-card" data-game="confusable"><div class="game-ico" style="background:#FFF1F2">🔎</div><div><strong>词组选字 · 错别字抓捕队</strong><small>按词组选出唯一正确的生字，一眼抓出混进来的形近字小怪兽！</small><span class="game-pill">⚡ 每5题 +1电量 · 42关</span></div></button>' +
        '<button class="game-card" data-game="polyphone"><div class="game-ico" style="background:#FFFBEB">🎚️</div><div><strong>多音字变身开关</strong><small>放假(jià)还是假装(jiǎ)？选对读音给核电电路合闸通电！</small><span class="game-pill">⚡ 每5题 +1电量 · 30关</span></div></button>' +
        '<button class="game-card" data-game="poems"><div class="game-ico" style="background:#ECFDF5">📜</div><div><strong>古诗 & 四字成语拼图</strong><small>三上必背古诗（山行/望天门山/望洞庭）＋高频成语趣味填词！</small><span class="game-pill">⚡ 每5题 +1电量 · 24关</span></div></button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="row between sectionhead"><h2>📚 三年级上册 · 8 单元拼音默写地图（满 3 遍 +1 ⭐）</h2>' +
      '<span class="badge">共 ' + allBank.length + ' 个课本重点词 · 已毕业 ' + s.firstMastered.length + ' 字</span></div>' +
      '<div class="unit-grid">' + unitCards + '</div>' +
    '</section>' +

    '<section class="section panel"><div class="row between" style="flex-wrap:wrap;gap:10px"><div>' +
      '<span class="tag">双货币实验账本</span>' +
      '<h3>⭐ 可用星星 ' + sum.availableStars + ' · ⚡ 发电能量 ' + sum.availablePower + ' · 元素已亮 ' + sum.litCount + '/118</h3>' +
      '<p class="muted" style="margin:4px 0 0">' + gridText + '</p>' +
    '</div><div class="row">' +
      button('⭐ 去元素馆点亮/升星', 'data-go="elements"', 'ghost') +
      button('⚡ 去星光小镇发电', 'data-go="reactor"', 'ghost') +
    '</div></div><div class="progress" style="margin-top:12px"><span style="width:' + ratio(sum.litCount / 118) + '"></span></div>' +
    (storageFault ? '<p class="error">当前浏览器可能无法保留记录，建议导出备份。</p>' : '') + '</section>';
}

// ============================================================================
// 4 Fun Mini-Games Engine (Earns ⚡ Only — NEVER ⭐!)
// ============================================================================
const GAME_META = {
  alchemy: { title: '🧪 汉字炼金台', sub: '选出正确偏旁与核心合体成字 · 每独立答对 5 题 +1 ⚡', bank: alchemyBank },
  confusable: { title: '🔎 词组选字抓捕队', sub: '根据词组意思选出正确汉字 · 每独立答对 5 题 +1 ⚡', bank: confusableBank },
  polyphone: { title: '🎚️ 多音字变身开关', sub: '为句中标黄的字选对正确读音 · 每独立答对 5 题 +1 ⚡', bank: polyphoneBank },
  poems: { title: '📜 古诗 & 成语拼图', sub: '补齐三上必背古诗和四字成语 · 每独立答对 5 题 +1 ⚡', bank: poemBank }
};

function startGame(kind) {
  stopVoice();
  const meta = GAME_META[kind];
  if (!meta || !meta.bank.length) return;
  const now = Date.now();
  const offCd = meta.bank.filter(q => now - (s.gameCooldowns[q.id] || 0) >= GAME_CD);
  const onCd = meta.bank.filter(q => now - (s.gameCooldowns[q.id] || 0) < GAME_CD);
  const pool = [...pickShuffle(offCd), ...pickShuffle(onCd)].slice(0, 8).map(q => ({
    q,
    opts: pickShuffle([...q.opts]),
    answered: null,
    hadWrong: false,
    gainNote: ''
  }));
  session = { isGame: true, kind, meta, pool, at: 0, correctFirst: 0, gamePower: 0, hitsThisRound: 0 };
  setPage('play');
}

function playGame() {
  if (!session || !session.isGame) { setPage('home'); return; }
  if (session.at >= session.pool.length) { finishGame(); return; }
  const item = session.pool[session.at], q = item.q;
  const gameProg = (s.gameHits || 0) % GAME_HITS_PER_POWER;
  let stageHtml = '';

  if (session.kind === 'alchemy') {
    const chosenRad = item.answered === q.radical ? q.radical : '？';
    const resultCh = item.answered === q.radical ? q.ans : '？';
    stageHtml =
      '<div class="centre"><span class="badge" style="background:#EEF2FF;color:#4338CA">按词组合成正确生字</span>' +
      '<h2 class="question" style="margin:10px 0 4px">' + esc(q.phrase) + '</h2></div>' +
      '<div class="alchemy-stage">' +
        '<div class="al-slot">' + esc(chosenRad) + '</div>' +
        '<span class="al-op">+</span>' +
        '<div class="al-slot">' + esc(q.base) + '</div>' +
        '<span class="al-op">=</span>' +
        '<div class="al-slot target">' + esc(resultCh) + '</div>' +
      '</div>';
  } else if (session.kind === 'confusable') {
    const shown = item.answered === q.ans ? q.phrase.replace(/（\s*）/g, '【' + q.ans + '】') : q.phrase;
    stageHtml =
      '<div class="centre"><span class="badge" style="background:#FFF1F2;color:#BE123C">选出括号里正确的汉字</span>' +
      '<h2 class="question" style="margin:14px 0 10px">' + esc(shown) + '</h2></div>';
  } else if (session.kind === 'polyphone') {
    const htmlSent = esc(q.sent).replace(/【([^】]+)】/, '<span class="poly-mark">$1</span>');
    stageHtml =
      '<div class="centre"><span class="badge" style="background:#FFFBEB;color:#B45309">多音字电路开关 · 选出正确读音</span>' +
      '<h2 class="question" style="margin:14px 0 10px;line-height:1.6">' + htmlSent + '</h2></div>';
  } else {
    const shown = item.answered === q.ans ? q.prompt.replace('____', '【' + q.ans + '】') : q.prompt;
    stageHtml =
      '<div class="centre"><span class="badge" style="background:#ECFDF5;color:#047857">' + esc(q.kind) + ' · ' + esc(q.title) + '</span>' +
      '<h2 class="question" style="margin:14px 0 10px;line-height:1.6">' + esc(shown) + '</h2></div>';
  }

  const targetAns = session.kind === 'alchemy' ? q.radical : q.ans;
  const optsHtml = '<div class="game-opts">' + item.opts.map(opt => {
    let cls = 'game-opt';
    if (item.answered !== null) {
      if (opt === targetAns) cls += ' ok';
      else if (opt === item.answered) cls += ' bad';
    }
    return '<button class="' + cls + '" data-gopt="' + esc(opt) + '" ' + (item.answered === targetAns ? 'disabled' : '') + '>' + esc(opt) + '</button>';
  }).join('') + '</div>';

  let outHtml = '';
  if (item.answered === targetAns) {
    outHtml = '<div class="row actions" style="margin:8px 0 6px">' + button(session.at + 1 < session.pool.length ? '下一题 →' : '查看充能战绩 🏆', 'data-act="gnext"', 'primary') + '</div>' +
      '<div class="answer pop"><strong>' + (item.hadWrong ? '✅ 选对啦！记住规律哦' : '🎉 一次命中！') + '</strong>' +
      '<p style="margin:5px 0 0">' + esc(q.tip) + '</p>' +
      (item.gainNote ? '<p style="margin:5px 0 0;font-weight:800;color:#047857">' + esc(item.gainNote) + '</p>' : '') +
      '</div>';
  } else if (item.answered !== null) {
    outHtml = '<div class="answer bad pop"><strong>😿 差一点点！再换一个试试</strong><p style="margin:4px 0 0">提示：仔细读一读词组和偏旁意思哦～</p></div>';
  }

  main.innerHTML = '<div class="work">' +
    navTitle(session.meta.title, '第 ' + (session.at + 1) + ' / ' + session.pool.length + ' 题 · ⚡ 蓄电 ' + gameProg + '/' + GAME_HITS_PER_POWER + '（选字游戏只产⚡不产⭐）') +
    '<div class="progress"><span style="width:' + Math.min(100, session.at / session.pool.length * 100) + '%"></span></div>' +
    '<section class="panel">' + stageHtml + optsHtml + outHtml + '</section></div>';
}

function answerGame(val) {
  if (!session || !session.isGame) return;
  const item = session.pool[session.at], q = item.q;
  const targetAns = session.kind === 'alchemy' ? q.radical : q.ans;
  if (item.answered === targetAns) return;

  item.answered = val;
  if (val === targetAns) {
    tone(true);
    if (!item.hadWrong) {
      session.correctFirst++;
      const now = Date.now();
      const last = Number(s.gameCooldowns[q.id]) || 0;
      if (now - last >= GAME_CD) {
        s.gameCooldowns[q.id] = now;
        s.gameHits = (s.gameHits || 0) + 1;
        session.hitsThisRound++;
        const mod = s.gameHits % GAME_HITS_PER_POWER;
        if (mod === 0) {
          session.gamePower++;
          item.gainNote = '⚡ 蓄电满 5 题！发电能量 +1 ⚡（可去星光小镇供电 4 小时！）';
        } else {
          item.gainNote = '🔋 发电蓄能 ' + mod + '/' + GAME_HITS_PER_POWER + '（再答对 ' + (GAME_HITS_PER_POWER - mod) + ' 题 +1 ⚡）';
        }
        save();
        syncNavWallet();
      } else {
        item.gainNote = '✨ 巩固成功！（这题刚充过电，换新题继续赚 ⚡ 吧）';
      }
    } else {
      item.gainNote = '💡 记住它啦！下次一次答对就能给发电槽蓄能 ⚡ 哦';
    }
  } else {
    item.hadWrong = true;
    tone(false);
  }
  playGame();
}

function finishGame() {
  syncNavWallet();
  const sum = window.StarElementsHub ? window.StarElementsHub.getSummary() : { availableStars: 0, availablePower: 0 };
  const prog = (s.gameHits || 0) % GAME_HITS_PER_POWER;
  main.innerHTML = '<div class="work">' +
    navTitle(session.meta.title + ' · 闯关完成！', '趣味选字专产发电能量 ⚡，守护星光小镇！') +
    '<section class="panel centre"><div style="font-size:56px;margin-bottom:6px">⚡</div>' +
    '<h2>一次答对 ' + session.correctFirst + ' / ' + session.pool.length + ' 题</h2>' +
    '<p class="muted">' +
      (session.gamePower > 0 ? '🎉 本轮充能获得 <b>+' + session.gamePower + ' ⚡ 发电能量</b>！<br>' : '🔋 当前游戏蓄电槽：<b>' + prog + '/' + GAME_HITS_PER_POWER + '</b>（再答对 ' + (GAME_HITS_PER_POWER - prog) + ' 题就 +1 ⚡）<br>') +
      '当前可用电量 <b>⚡ ' + sum.availablePower + '</b> · 可用星星 <b>⭐ ' + sum.availableStars + '</b>（想赚 ⭐ 去练看拼音默写满 3 遍哦！）' +
    '</p>' +
    '<div class="row actions">' +
      button('再来一局 ' + session.meta.title, 'data-game="' + session.kind + '"', 'primary') +
      button('⚡ 去星光小镇发电 (' + sum.availablePower + '⚡)', 'data-go="reactor"') +
      button('回实验台', 'data-go="home"', 'ghost') +
    '</div></section></div>';
}

// ============================================================================
// Core Dictation Engine (3× Clean Independent Writes = +1 ⭐!)
// ============================================================================
function start(mode, unitFilter) {
  stopVoice();
  let pool, label;
  const avail = unitFilter ? bank().filter(r => r.unit === unitFilter) : selected();
  if (mode === 'unitWrite') {
    // 优先排未满 3 遍的新字，学完后也可以整单元巩固
    const unmastered = avail.filter(r => !s.firstMastered.includes(r.ch));
    const mastered = avail.filter(r => s.firstMastered.includes(r.ch));
    pool = [...unmastered, ...pickShuffle(mastered)];
    label = (unitFilter || '单元') + ' · 拼音默写(拿⭐)';
  } else if (mode === 'today') {
    const unmastered = avail.filter(r => !s.firstMastered.includes(r.ch));
    const ready = avail.filter(due);
    pool = unmastered.length ? [...unmastered, ...ready.filter(r => !unmastered.includes(r))] : ready;
    label = '今日综合默写';
  } else if (mode === 'power') {
    const learned = bank().filter(r => s.firstMastered.includes(r.ch));
    if (!learned.length) { toast('先在下面选一个单元默写满 3 遍毕业几个生字，毕业的熟字就能来充能赚 ⚡ 啦！'); return; }
    const ready = readyPowerChars(bank());
    if (!ready.length) { toast('刚复习完的熟字正在蓄电中（同字间隔 4 小时可再充能），先去玩上面的趣味充能游戏赚 ⚡ 吧！'); return; }
    pool = pickShuffle(ready.sort((a, b) => (s.reviewCooldowns[id(a)] || 0) - (s.reviewCooldowns[id(b)] || 0)).slice(0, 18));
    label = '⚡ 熟字复习充能';
  } else if (mode === 'wrong') {
    pool = wrong();
    label = '错字专项消灭';
  } else if (mode === 'random') {
    pool = pickShuffle(avail);
    label = '随机小测';
  } else if (mode === 'unit') {
    pool = avail;
    label = '范围小测';
  } else if (mode === 'listen') {
    const unm = avail.filter(r => !s.firstMastered.includes(r.ch));
    pool = unm.length ? unm : pickShuffle(avail);
    label = '🎧 听写挑战(拿⭐)';
  } else if (mode === 'learn') {
    if (!avail.length) { toast('这个范围没有生字。'); return; }
    session = { mode: 'learn', pool: avail, label: (unitFilter || '三年级上册') + ' · 观察生字', at: 0 };
    setPage('play');
    return;
  }
  if (!pool || !pool.length) { toast('当前范围没有可练的生字啦。'); return; }
  const countTake = Math.min(pool.length, s.daily);
  session = {
    isGame: false, mode, unitFilter: unitFilter || '', label,
    pool: pool.slice(0, countTake).map(r => ({ r, retry: false })),
    at: 0, out: null, peeked: false, answers: [],
    newStars: 0, newPower: 0, progressed: 0, lastGainNote: ''
  };
  setPage('play');
}

function startDrillUnmastered() {
  if (!session || !session.pendingNew || !session.pendingNew.length) return;
  stopVoice();
  const list = pickShuffle([...session.pendingNew]);
  session = {
    isGame: false, mode: session.mode, unitFilter: session.unitFilter || '',
    label: '🔥 趁热再默一遍（冲 3/3 拿 ⭐）',
    pool: list.map(r => ({ r, retry: false })),
    at: 0, out: null, peeked: false, answers: [],
    newStars: 0, newPower: 0, progressed: 0, lastGainNote: ''
  };
  setPage('play');
}

function questionType() { return session.mode === 'listen' ? 'listen' : 'write'; }

function give(ok) {
  if (!session || session.out !== null) return;
  const { r, retry } = session.pool[session.at], k = id(r), now = Date.now();
  const old = s.records[k] || { ok: 0, bad: 0, stage: 0, due: 0, last: 0, wrong: false };
  const x = { ...old };
  session.lastGainNote = '';

  if (ok) {
    x.ok++;
    if (session.peeked) {
      session.lastGainNote = '💡 本遍偷看过提示，不加 3/3 熟练度也不给 ⭐/⚡；已排到本轮后面，等会独立再写一次！';
    } else if (!s.firstMastered.includes(r.ch)) {
      // 新字：必须完全独立无提示写对 3 遍才毕业给 +1 ⭐！
      const nextStg = Math.min(REQ_WRITES, getCharStage(r.ch) + 1);
      s.masteryStage[r.ch] = nextStg;
      if (nextStg >= REQ_WRITES) {
        s.firstMastered.push(r.ch);
        s.reviewCooldowns[k] = now;
        session.newStars++;
        session.lastGainNote = '🎉 3/3 彻底熟练毕业！「' + r.ch + '」正式获得 +1 ⭐ 星星（可去元素表点亮/升星）！';
      } else {
        session.progressed++;
        const dots = '🟢'.repeat(nextStg) + '⚪'.repeat(REQ_WRITES - nextStg);
        session.lastGainNote = '🌱 独立默写对第 ' + nextStg + ' 遍！（' + dots + ' ' + nextStg + '/3 · 再独立写对 ' + (REQ_WRITES - nextStg) + ' 遍拿 +1 ⭐）';
      }
      x.wrong = false;
    } else {
      // 已毕业熟字：复习满 2 字 = +1 ⚡
      const lastRev = Number(s.reviewCooldowns[k]) || 0;
      if (!retry && now - lastRev >= REVIEW_CD) {
        s.reviewCooldowns[k] = now;
        s.reviewCount = (s.reviewCount || 0) + 1;
        if (s.reviewCount % 2 === 0) {
          session.newPower++;
          session.lastGainNote = '⚡ 熟字复习满 2 字，充能 +1 ⚡（可给星光小镇供电 4 小时）！';
        } else {
          session.lastGainNote = '🔋 熟字复习蓄电 1/2（再复习写对 1 个熟字 +1 ⚡）！';
        }
      } else {
        session.lastGainNote = '✨ 熟字巩固完成！';
      }
      x.wrong = false;
    }
    x.last = now;
    const next = new Date(now); next.setDate(next.getDate() + 1); next.setHours(0, 0, 0, 0);
    x.due = next.getTime();
  } else {
    x.bad++; x.stage = 0; x.due = now; x.wrong = true; x.last = 0;
    if (!session.pool.slice(session.at + 1).some(q => id(q.r) === k)) session.pool.push({ r, retry: true });
  }
  s.records[k] = x;
  save();
  syncNavWallet();
  tone(ok);
  session.out = { ok };
  session.answers.push({ k, ok, r });
  showOutcome();
}

function peekWriteHint() {
  if (!session || session.out !== null) return;
  const { r } = session.pool[session.at], k = id(r);
  session.peeked = true;
  if (!session.pool.slice(session.at + 1).some(q => id(q.r) === k)) {
    session.pool.push({ r, retry: true });
  }
  const box = D.querySelector('#peekArea');
  if (box) {
    box.innerHTML = '<div class="peek-box pop">👀 看一眼记住它：<b>' + esc(r.word) + '</b>（重点字：<b>' + esc(r.ch) + '</b> · 部首「' + esc(r.radical || '?') + '」· ' + esc(r.strokes || '?') + ' 画）<br><small>本遍已看提示不算 3/3 进度，照着练一遍，等会独立再默一次！</small></div>';
  }
  speak(r.word);
}

function showOutcome() {
  const current = session.pool[session.at]; if (!current) return;
  const { r } = current, out = session.out, target = D.querySelector('#outcome');
  if (!target || !out) return;
  D.querySelectorAll('#grade button,#reveal,#peekBtn').forEach(b => b.disabled = true);
  const gainLine = out.ok && session.lastGainNote ? '<p style="margin:6px 0 0;font-weight:800;color:#047857">' + esc(session.lastGainNote) + '</p>' : '';
  target.innerHTML = '<div class="answer ' + (out.ok ? '' : 'bad') + ' pop"><strong>' + (out.ok ? '核对正确' : '记进错字本，等会再试一次') + '</strong>　<b>' + esc(r.word) + '</b> <span class="muted">' + esc(r.wordPy) + '</span><p>' + esc(r.example) + '</p>' + gainLine + '</div><div class="row actions">' + button(session.at + 1 < session.pool.length ? '下一题 →' : '查看本轮战绩 🏆', 'data-act="next"', 'primary') + '</div>';
  target.querySelector('button').focus({ preventScroll: true });
}

function play() {
  if (!session) { setPage('home'); return; }
  if (session.isGame) { playGame(); return; }
  if (session.mode === 'learn') { learn(); return; }
  if (session.at >= session.pool.length) { finish(); return; }
  const { r, retry } = session.pool[session.at], m = questionType();
  const stg = getCharStage(r.ch);
  const mastered = s.firstMastered.includes(r.ch);
  const stageBadge = mastered
    ? '<div class="stage-pill" style="background:#EFF6FF;color:#1D4ED8">✅ 已掌握熟字（复习赚 ⚡）</div>'
    : '<div class="stage-pill">新字「' + esc(r.ch) + '」熟练度：' + '🟢'.repeat(stg) + '⚪'.repeat(REQ_WRITES - stg) + ' (' + stg + '/3 满3遍拿⭐)</div>';
  const cue = m === 'listen' ? '🎧 点播放听词语，写下来' : esc(r.wordPy);
  const note = m === 'listen' ? '先点播放，再点田字格放大书写（或写在纸上）。' : '看拼音写词语！点田字格可全屏放大手写，也可以拿纸笔写完再核对。';

  const inner = (m === 'listen' ? '<div class="row actions">' + button('🔊 播放词语', 'data-act="audio"', 'primary') + '</div>' : '') +
    '<div class="sheet">' + Array.from(r.word).map((_, i) => '<canvas class="gridbox" aria-label="第 ' + (i + 1) + ' 个字的田字格" width="256" height="256"></canvas>').join('') + '</div>' +
    '<div id="peekArea"></div>' +
    '<div class="row actions">' +
      button('擦掉重写', 'data-act="clear"') +
      button('💡 偷看汉字(不算⭐)', 'data-act="peek" id="peekBtn"', 'ghost') +
      button('🤖 写完了，自动批改', 'data-act="grade" id="gradeBtn"', 'primary') +
    '</div>' +
    '<div class="centre"><button class="paper-link" data-act="reveal" id="reveal">📝 用纸笔写的？点此家长手动核对</button></div>' +
    '<div id="compare"></div>';

  main.innerHTML = '<div class="work">' +
    navTitle(esc(session.label), '第 ' + (session.at + 1) + ' / ' + session.pool.length + ' 题 · ' + esc(r.lesson) + (retry ? ' · 🔄 返场巩固' : '')) +
    '<div class="progress"><span style="width:' + Math.min(100, session.at / session.pool.length * 100) + '%"></span></div>' +
    '<section class="panel"><div class="centre">' + stageBadge + '<div class="muted">' + note + '</div></div><h2 class="question">' + cue + '</h2>' + inner + '<div id="outcome" aria-live="polite"></div></section></div>';
  D.querySelectorAll('.sheet canvas').forEach(window.StarWritingPad.attach);
  if (session.out) showOutcome();
}

function composeSheetPng() {
  const cells = [...D.querySelectorAll('.sheet canvas')];
  if (!cells.length) return '';
  const size = 220, gap = 16, pad = 16;
  const out = D.createElement('canvas');
  out.width = pad * 2 + cells.length * size + (cells.length - 1) * gap;
  out.height = pad * 2 + size;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, out.width, out.height);
  cells.forEach((c, idx) => {
    const x = pad + idx * (size + gap), y = pad;
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, size, size);
    ctx.drawImage(c, x, y, size, size);
  });
  return out.toDataURL('image/png').replace(/^data:image\/\w+;base64,/, '');
}

async function callAIGrade(targetWord, imageBase64) {
  // 路径 1：优先走 VPS 后端代理（免翻墙 + 密钥不上前端）
  try {
    const ctrl = new AbortController();
    const tmr = setTimeout(() => ctrl.abort(), 11000);
    const res = await fetch('/api/town-ai/grade-hanzi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetWord, imageBase64 }),
      signal: ctrl.signal
    });
    clearTimeout(tmr);
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok) return data;
    }
  } catch {}

  // 路径 2：若家长台已在本机保存 Studio Key，直接调用 Gemini 3.5 Flash 视觉批改
  const key = (s.studioKey || '').trim();
  if (!key) return { ok: false, reason: '未连接 AI 代理' };
  const prompt = [
    '你是一位严谨又温柔的小学三年级语文手写批改助手。',
    '图片中是 8 岁小朋友在田字格里用手指/鼠标手写的词语，目标正确答案是：「' + targetWord + '」（共 ' + Array.from(targetWord).length + ' 个字，从左到右排列）。',
    '请仔细辨认图片中手写的每一个汉字，并与目标词「' + targetWord + '」逐字比对：',
    '1. 只要字形基本正确、偏旁和主要笔画都对（允许小朋友手指书写歪扭、连笔或比例不够工整），就判 pass: true。',
    '2. 如果出现空白格、乱涂乱画、写了别的同音字/形近字、写错偏旁、明显缺漏或多余关键笔画，必须严格判 pass: false，并用简短亲切的 1 句话指出具体哪个字错在哪一笔！',
    '严格只输出 JSON（不要 markdown 代码块）：{"pass":true或false,"recognized":"你认出的手写字","feedback":"一句简短具体的夸奖或错笔提示"}'
  ].join('\n');

  let lastReason = '额度或网络受限';
  for (const model of ['gemini-3.5-flash', 'gemini-3.5-flash-lite']) {
    try {
      const ctrl = new AbortController();
      const tmr = setTimeout(() => ctrl.abort(), 12000);
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'image/png', data: imageBase64 } }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 400, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } }
        }),
        signal: ctrl.signal
      });
      clearTimeout(tmr);
      if (!r.ok) { lastReason = model + ' ' + r.status; continue; }
      const d = await r.json();
      const txt = d?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || '';
      const m = txt.match(/\{[\s\S]*\}/);
      if (!m) { lastReason = '返回格式异常'; continue; }
      const parsed = JSON.parse(m[0]);
      return {
        ok: true,
        model,
        pass: Boolean(parsed.pass),
        recognized: String(parsed.recognized || '').slice(0, 20),
        feedback: String(parsed.feedback || '').slice(0, 140)
      };
    } catch (err) {
      lastReason = err.name === 'AbortError' ? '连接超时' : '网络不通';
    }
  }
  return { ok: false, reason: lastReason };
}

async function startStrokeQuizFallback(r, reason) {
  const cmp = D.querySelector('#compare');
  if (!cmp) return;
  if (!window.HanziWriter) {
    toast('本地笔顺组件未就绪，已切换手动核对');
    reveal();
    return;
  }
  const chars = Array.from(r.word);
  let idx = 0, totalMistakes = 0;
  cmp.innerHTML =
    '<div class="ai-grade-box pop">✏️ AI 批改暂不可用（' + esc(reason || '已离线') + '），已自动切换 <b>方案 B · 本地笔顺自动判对错</b>！</div>' +
    '<div class="quiz-pad-wrap pop"><div id="quizStatus" style="font-weight:900;color:#1E3A8A"></div>' +
    '<div id="quizBox" class="quiz-svg-box"></div>' +
    '<small class="muted">按正确笔画在方框里写出每个字（连错 2 笔会闪红线提示；总失误 ≤ 2 次算过关！）</small></div>';

  async function runChar() {
    if (!session || session.out !== null) return;
    const ch = chars[idx];
    const stEl = D.querySelector('#quizStatus'), box = D.querySelector('#quizBox');
    if (!stEl || !box) return;
    stEl.textContent = '正在判第 ' + (idx + 1) + ' / ' + chars.length + ' 字（拼音：' + r.wordPy + ' · 已失误 ' + totalMistakes + ' 笔）';
    box.innerHTML = '';
    try {
      const hex = ch.codePointAt(0).toString(16);
      const f = await fetch('strokes/' + hex + '.json');
      if (!f.ok) throw Error('NO_STROKE');
      const data = await f.json();
      const qWriter = HanziWriter.create(box, ch, {
        width: 216, height: 216, padding: 12,
        showCharacter: false, showOutline: false,
        showHintAfterMisses: 2, highlightOnComplete: true,
        drawingWidth: 22, strokeColor: '#1E3A8A', drawingColor: '#0F766E', outlineColor: '#CBD5E1',
        charDataLoader: (_, done) => done(data)
      });
      qWriter.quiz({
        onMistake() {
          totalMistakes++;
          tone(false);
          if (stEl.isConnected) stEl.textContent = '第 ' + (idx + 1) + ' / ' + chars.length + ' 字 · 这一笔不太对哦（累计失误 ' + totalMistakes + ' 笔）';
        },
        onCorrectStroke() { tone(true); },
        onComplete() {
          idx++;
          if (idx < chars.length) {
            setTimeout(runChar, 450);
          } else {
            const passed = totalMistakes <= 2;
            cmp.innerHTML = '<div class="ai-grade-box ' + (passed ? 'ok' : 'bad') + ' pop">' +
              (passed
                ? '✅ 本地笔顺测验通过！全词「' + esc(r.word) + '」笔画准确（失误 ' + totalMistakes + ' 笔）！'
                : '💪 全词「' + esc(r.word) + '」写完了，但笔顺/笔画失误了 ' + totalMistakes + ' 次（超过 2 次），再练一遍记牢哦！') +
              '</div>';
            give(passed);
          }
        }
      });
    } catch {
      toast('该字暂缺本地笔顺，已切换手动核对');
      reveal();
    }
  }
  runChar();
}

async function gradeHandwriting() {
  if (!session || session.out !== null) return;
  const cells = [...D.querySelectorAll('.sheet canvas')];
  if (cells.some(c => !window.StarWritingPad.hasInk(c))) {
    toast('还有田字格空着呢！点田字格放大把每个字写完再交卷哦～');
    return;
  }
  const { r } = session.pool[session.at];
  const gBtn = D.querySelector('#gradeBtn'), cmp = D.querySelector('#compare');
  if (gBtn) gBtn.disabled = true;
  if (cmp) cmp.innerHTML = '<div class="ai-grade-box pop">🤖 AI 老师正在仔细看你写的「' + esc(r.wordPy) + '」…请稍等 1 秒</div>';

  const pngB64 = composeSheetPng();
  const res = await callAIGrade(r.word, pngB64);
  if (!session || session.out !== null) return;

  if (res && res.ok) {
    if (cmp) {
      cmp.innerHTML = '<div class="ai-grade-box ' + (res.pass ? 'ok' : 'bad') + ' pop">' +
        '<div><b>' + (res.pass ? '🤖 AI 视觉批改通过！✅' : '🤖 AI 老师发现小问题哦！') + '</b>' +
        (res.recognized ? '（识别手写：「' + esc(res.recognized) + '」）' : '') + '</div>' +
        '<p style="margin:6px 0 0;font-weight:700">' + esc(res.feedback || (res.pass ? '写得真棒！' : '再仔细对照标准字写一遍吧！')) + '</p>' +
        '</div>';
    }
    give(Boolean(res.pass));
  } else {
    // AI 没额度或报错 -> 自动降级到方案 B 本地笔顺判对错！
    startStrokeQuizFallback(r, res?.reason || 'AI 暂不可用');
  }
}

function reveal() {
  if (!session || session.out || D.querySelector('#grade')) return;
  const r = session.pool[session.at].r; const b = D.querySelector('#reveal'); if (b) b.disabled = true;
  D.querySelector('#compare').innerHTML = '<div class="answer centre"><p>纸笔手写核对：逐字比一比，写错哪怕一笔也要诚实选「有写错」哦～</p><b style="font-size:28px;letter-spacing:4px">' + esc(r.word) + '</b><p class="muted">' + esc(r.wordPy) + '</p><div id="grade" class="row actions">' + button('有写错，再练练', 'data-act="wrong"') + button('全写对啦！', 'data-act="right"', 'primary') + '</div></div>';
  D.querySelector('#grade button').focus({ preventScroll: true });
}

function finish() {
  const today = new Date().toLocaleDateString('sv-SE');
  if (!session.practiceChecked) {
    session.practiceChecked = true;
    if (new Set(session.answers.filter(a => a.ok).map(a => a.k)).size >= 3 && s.lastPracticeDay !== today) {
      s.lastPracticeDay = today; s.practiceRewards++; session.dailyAward = true; session.newPower++; save();
    }
  }
  syncNavWallet();
  const sum = window.StarElementsHub ? window.StarElementsHub.getSummary() : { availableStars: s.firstMastered.length, availablePower: 0 };
  const ok = session.answers.filter(a => a.ok).length, total = session.answers.length;

  const uniq = [], seen = new Set();
  session.pool.forEach(item => { if (!seen.has(item.r.ch)) { seen.add(item.r.ch); uniq.push(item.r); } });
  const pendingNew = uniq.filter(r => !s.firstMastered.includes(r.ch));
  session.pendingNew = pendingNew;

  const gains = [];
  if (session.newStars) gains.push('3/3 毕业新获 +' + session.newStars + ' ⭐');
  if (session.progressed) gains.push('新字熟练度推进 ' + session.progressed + ' 次');
  if (session.newPower) gains.push('发电充能 +' + session.newPower + ' ⚡' + (session.dailyAward ? '（含今日满3题奖）' : ''));

  main.innerHTML = '<div class="work">' + navTitle('默写实验完成！', '一笔一画独立写对 3 遍，才是真正记牢啦。') +
    '<section class="panel centre"><img width="76" src="flask.svg" alt="">' +
    '<h2>' + ok + ' / ' + total + ' 题核对正确</h2>' +
    '<p class="muted">' + (storageFault ? '⚠️ 进度还没保存，请先检查浏览器存储。' : (gains.length ? '🎉 本轮' + gains.join(' · ') + '！' : '✨ 练习完成！') +
      (pendingNew.length ? '<br>本组还有 <b>' + pendingNew.length + '</b> 个新字未满 3 遍，趁热再默一遍马上拿 ⭐！' : '') +
      '<br>当前可用星星 <b>⭐ ' + sum.availableStars + '</b> · 可用发电能量 <b>⚡ ' + sum.availablePower + '</b>') + '</p>' +
    '<div class="row actions">' +
      (pendingNew.length ? button('🔥 趁热再默一遍未满 3 遍新字 (' + pendingNew.length + ')', 'data-act="drillNew"', 'primary') : '') +
      button('⭐ 去元素馆 (' + sum.availableStars + '⭐)', 'data-go="elements"', pendingNew.length ? '' : 'primary') +
      button('⚡ 去星光小镇发电 (' + sum.availablePower + '⚡)', 'data-go="reactor"') +
      button('回实验台', 'data-go="home"', 'ghost') +
    '</div></section></div>';
}

function learn() {
  const r = session.pool[session.at]; learnId = id(r); writer = null;
  const stg = getCharStage(r.ch);
  main.innerHTML = '<div class="work">' + navTitle(esc(session.label), '第 ' + (session.at + 1) + ' / ' + session.pool.length + ' 字 · ' + esc(r.lesson)) +
    '<section class="panel"><div class="learn-grid"><div id="charbox" class="gridbox glyph" aria-label="' + esc(r.ch) + '">' + esc(r.ch) + '</div><div>' +
    '<div class="tag">' + esc(r.py) + ' · 熟练度 ' + '🟢'.repeat(stg) + '⚪'.repeat(REQ_WRITES - stg) + '</div>' +
    '<h2>' + esc(r.word) + ' <small class="muted" style="font-size:15px">' + esc(r.wordPy) + '</small></h2>' +
    '<p class="muted">部首：' + esc(r.radical || '未录入') + '　笔画：' + esc(r.strokes || '未录入') + '</p>' +
    '<p>' + esc(r.related && r.related !== r.word ? '拓展组词：' + r.related : '') + '</p>' +
    '<p>' + esc(r.example) + '</p></div></div>' +
    '<div class="row section">' + button('🔊 听字音', 'data-act="charAudio"') + button('🔊 听词语', 'data-act="learnAudio"') + button('✍️ 看笔顺动画', 'data-act="stroke"') + '</div>' +
    '<p class="muted" id="stroke-note"></p></section>' +
    '<div class="row between">' + button('← 上一个', 'data-act="prevLearn" ' + (session.at === 0 ? 'disabled' : '')) + button('下一个 →', 'data-act="nextLearn" ' + (session.at + 1 === session.pool.length ? 'disabled' : ''), 'primary') + '</div></div>';
}

async function animateStroke() {
  const r = session?.pool?.[session.at]; if (!r?.ch) return;
  const k = learnId, box = D.querySelector('#charbox'), note = D.querySelector('#stroke-note');
  if (writer) { writer.animateCharacter(); return; }
  if (!window.HanziWriter) { note.textContent = '笔顺组件暂不可用。'; return; }
  try {
    const hex = r.ch.codePointAt(0).toString(16);
    const f = await fetch('strokes/' + hex + '.json');
    if (!f.ok) throw Error();
    const data = await f.json();
    if (learnId !== k || !box.isConnected || writer) return;
    box.textContent = '';
    writer = HanziWriter.create(box, r.ch, { width: 110, height: 110, padding: 9, strokeColor: '#234439', outlineColor: '#e0d9cc', strokeAnimationSpeed: 1, delayBetweenStrokes: 140, charDataLoader: (_, done) => done(data) });
    await writer.animateCharacter();
  } catch { if (note.isConnected) { box.textContent = r.ch; writer = null; note.textContent = '这个字暂未内置本地笔顺动画，可以照着字形和部首结构练习哦。'; } }
}

function review() {
  const all = wrong().sort((a, b) => s.records[id(b)].bad - s.records[id(a)].bad);
  main.innerHTML = navTitle('错字本', '写错过的生字会自动收集在这里，随时点下面重新默写消灭它们！') +
    '<section class="panel"><div class="row">' + button('消灭错字（' + all.length + '）', 'data-start="wrong" ' + (!all.length ? 'disabled' : ''), 'primary') + button('打印错字练习纸', 'data-act="print" ' + (!all.length ? 'disabled' : '')) + '</div>' +
    '<div class="list">' + (all.length ? all.map(r => {
      const v = s.records[id(r)];
      return '<div class="row between"><span>' + esc(r.wordPy) + ' · <b>' + esc(r.word) + '</b> <small class="muted">(' + esc(r.unit) + ')</small></span><span class="badge">错 ' + v.bad + ' 次</span></div>';
    }).join('') : '<p class="muted">还没有错字！去单元默写或趣味游戏闯关吧。</p>') + '</div></section>' +
    '<section class="print"><h1>汉字实验室 · 错字默写</h1><p>看拼音，把词语写在横线上。</p><ol>' + all.map(r => '<li>' + esc(r.wordPy) + '　＿＿＿＿＿＿＿＿</li>').join('') + '</ol><div class="key"><h2>家长核对用</h2><ol>' + all.map(r => '<li>' + esc(r.word) + '</li>').join('') + '</ol></div></section>';
}

function opts(list, current, first) { return '<option value="">' + first + '</option>' + list.map(x => '<option value="' + esc(x) + '" ' + (x === current ? 'selected' : '') + '>' + esc(x) + '</option>').join(''); }
function parent() {
  const n = stats().reduce((c, r) => c + r.ok + r.bad, 0), successes = stats().reduce((c, r) => c + r.ok, 0);
  const units = [...new Set(bank().map(r => r.unit))], lessons = [...new Set(bank().filter(r => !s.range || r.unit === s.range).map(r => r.lesson))];
  main.innerHTML = navTitle('家长台', '题库和进度保存在当前浏览器；可导入老师发的补充生字表或导出备份。') +
    '<section class="panel"><div class="row between"><h3>学习记录</h3><span class="badge">默写核对 ' + n + ' 次 · 趣味游戏答对 ' + (s.gameHits || 0) + ' 题 · ' + (n ? ratio(successes / n) + ' 正确' : '尚无默写') + '</span></div>' +
    '<div class="fields"><label>默认练习单元<select id="range">' + opts(units, s.range, '全部 8 个单元') + '</select></label><label>课文 / 分组<select id="lesson">' + opts(lessons, s.lesson, '全部课文') + '</select></label><label>每组默写题数 <input id="daily" type="number" min="1" max="20" value="' + s.daily + '"></label><label>🤖 AI 手写视觉批改 Studio Key（仅保存在本机浏览器，不上传；若 AI 报错/无额度将自动降级本地笔顺测验）<input id="studioKey" type="password" placeholder="粘贴 Google AI Studio Key（如 AQ.xxx）" value="' + esc(s.studioKey || '') + '"></label><label class="row" style="display:flex"><input type="checkbox" id="sound" ' + (s.sound ? 'checked' : '') + '>开启答题音效</label></div>' +
    '<div class="row section">' + button('按范围小测', 'data-start="unit"', 'primary') + button('随机小测', 'data-start="random"') + button('导出完整备份', 'data-act="export"') + '<label class="btn">导入备份<input id="importBackup" type="file" accept=".json,application/json" hidden></label>' + button('打印错字本', 'data-act="reviewPrint"') + '</div></section>' +
    '<section class="section panel"><h3>导入补充生字</h3><p class="muted">已内置统编版三上 8 个单元 ' + seed.length + ' 个课本重点词。如需补充学校小考词，每行用竖线 | 或制表符分隔。</p>' +
    '<div class="fields"><label>单元<input id="unitInput" placeholder="例如：第一单元" maxlength="30" value="' + esc(parentDraft?.unit || '') + '"></label><label>课文<input id="lessonInput" placeholder="填写课文名" maxlength="40" value="' + esc(parentDraft?.lesson || '') + '"></label>' +
    '<label>生字 | 字拼音 | 词语 | 词语拼音 | 部首 | 笔画 | 例句 | 另一个组词<textarea id="lines" placeholder="察 | chá | 观察 | guān chá | 宀 | 14 | 仔细观察蒲公英。 | 察觉">' + esc(parentDraft?.lines || '') + '</textarea></label></div>' +
    '<div class="row section">' + button('导入这一课', 'data-act="importBank"', 'primary') + '</div><p id="bankError" class="error" role="status"></p><p class="muted">已额外录入 ' + s.custom.length + ' 条自定义字词。</p></section>';
}

function importBank() {
  const err = D.querySelector('#bankError'), unit = text(D.querySelector('#unitInput').value, 30), lesson = text(D.querySelector('#lessonInput').value, 40), raw = D.querySelector('#lines').value;
  parentDraft = { unit, lesson, lines: raw, edit: parentDraft?.edit };
  if (!unit || !lesson || !raw.trim()) { err.textContent = '请先填单元、课文和要导入的字词。'; return; }
  const lines = raw.trim().split(/\r?\n/).filter(x => x.trim());
  if (lines.length > 500 || raw.length > 160000) { err.textContent = '每次最多导入 500 行。'; return; }
  const incoming = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], [ch, py, word, wordPy, radical, strokes, example, related] = line.split(line.includes('\t') ? '\t' : '|');
    const r = clean({ ch, py, word, wordPy, radical, strokes, example, related, unit, lesson });
    if (!valid(r)) { err.textContent = '第 ' + (i + 1) + ' 行不完整：请检查前四项及词语是否包含该字。'; return; }
    incoming.push(r);
  }
  const map = new Map(s.custom.map(r => [id(r), r]));
  for (const r of incoming) map.set(id(r), r);
  s.custom = [...map.values()]; s.range = unit; s.lesson = lesson; parentDraft = null; save(); parent(); toast('已保存 ' + incoming.length + ' 条自定义字词！');
}

function exportBackup() {
  const u = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' })), a = D.createElement('a');
  a.href = u; a.download = '汉字实验室-学习备份.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  toast('已导出本机的字库和学习记录。');
}

function show() {
  switch (page) {
    case 'home': home(); break;
    case 'play': play(); break;
    case 'review': review(); break;
    case 'parent': parent(); break;
  }
}

D.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const { go, start: mode, act, game, gopt, unitWrite, unitLearn } = b.dataset;
  if (go) {
    stopVoice();
    if (go === 'elements') { location.assign('/elements/'); return; }
    if (go === 'reactor') { location.assign('/reactor/'); return; }
    setPage(go); return;
  }
  if (game) { startGame(game); return; }
  if (gopt !== undefined) { answerGame(gopt); return; }
  if (unitWrite) { start('unitWrite', unitWrite); return; }
  if (unitLearn) { start('learn', unitLearn); return; }
  if (mode) { start(mode); return; }
  switch (act) {
    case 'gnext': session.at++; playGame(); break;
    case 'next': stopVoice(); session.at++; session.out = null; session.peeked = false; show(); break;
    case 'drillNew': startDrillUnmastered(); break;
    case 'audio': speak(session.pool[session.at].r.word); break;
    case 'charAudio': speak(session.pool[session.at].ch); break;
    case 'learnAudio': speak(session.pool[session.at].word); break;
    case 'prevLearn': stopVoice(); session.at--; learn(); break;
    case 'nextLearn': stopVoice(); session.at++; learn(); break;
    case 'stroke': animateStroke(); break;
    case 'clear': D.querySelectorAll('.sheet canvas').forEach(window.StarWritingPad.clear); break;
    case 'peek': peekWriteHint(); break;
    case 'grade': gradeHandwriting(); break;
    case 'reveal': reveal(); break;
    case 'wrong': give(false); break;
    case 'right': give(true); break;
    case 'print': window.print(); break;
    case 'reviewPrint': setPage('review'); if (wrong().length) window.print(); else toast('目前没有错字可打印。'); break;
    case 'export': exportBackup(); break;
    case 'importBank': importBank(); break;
  }
});

D.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'range') { s.range = t.value; s.lesson = ''; save(); parent(); }
  if (t.id === 'lesson') { s.lesson = t.value; save(); }
  if (t.id === 'daily') { s.daily = Math.min(20, Math.max(1, Math.floor(+t.value || 6))); t.value = s.daily; save(); }
  if (t.id === 'studioKey') { s.studioKey = text(t.value, 160); save(); toast(s.studioKey ? '✅ 已保存本机 AI 批改 Key！默写完点「自动批改」立即生效' : '已清除本机 AI Key（将优先走服务端代理或本地笔顺测验）'); }
  if (t.id === 'sound') { s.sound = t.checked; save(); }
  if (t.id === 'importBackup' && t.files?.[0]) {
    try {
      const f = t.files[0]; if (f.size > 3000000) throw Error('备份超过 3 MB。');
      const next = sanitize(JSON.parse(await f.text()));
      if (!window.confirm('导入会替换当前浏览器的字库和进度。确定替换吗？')) { t.value = ''; return; }
      s = next; parentDraft = null; save(); parent(); toast('备份已恢复。');
    } catch (err) { toast('无法导入：' + (err instanceof SyntaxError ? '不是有效的备份 JSON' : err.message)); }
    finally { t.value = ''; }
  }
});

window.addEventListener('pageshow', syncNavWallet);
window.addEventListener('storage', syncNavWallet);
setPage('home');
