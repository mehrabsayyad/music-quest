const STORAGE_KEY = 'musicQuest';
const XP_PER_MINUTE = 10;
const XP_PER_LEVEL = 100;

const RANKS = [
  { min: 1, title: 'تازه‌کار' },
  { min: 3, title: 'شنونده' },
  { min: 5, title: 'کاوشگر' },
  { min: 8, title: 'جمع‌کننده' },
  { min: 12, title: 'حرفه‌ای' },
  { min: 18, title: 'استاد' },
  { min: 25, title: 'افسانه' },
];

const BADGES = [
  { id: 'first', title: 'اولین آهنگ', desc: 'اولین آهنگ را پخش کن', check: s => s.tracksPlayed.length >= 1 },
  { id: 'five', title: 'کلکسیونر', desc: '۵ آهنگ متفاوت پخش کن', check: s => s.tracksPlayed.length >= 5 },
  { id: 'ten_min', title: '۱۰ دقیقه گوش دادن', desc: 'مجموعاً ۱۰ دقیقه گوش بده', check: s => s.totalSeconds >= 600 },
  { id: 'hour', title: 'یک ساعت', desc: 'مجموعاً ۱ ساعت گوش بده', check: s => s.totalSeconds >= 3600 },
  { id: 'streak3', title: 'سه روز پیاپی', desc: '۳ روز پشت سر هم گوش بده', check: s => s.streak >= 3 },
  { id: 'streak7', title: 'یک هفته', desc: '۷ روز پشت سر هم گوش بده', check: s => s.streak >= 7 },
  { id: 'finisher', title: 'تمام‌کننده', desc: '۵ آهنگ را تا آخر گوش بده', check: s => s.tracksFinished >= 5 },
  { id: 'rich', title: 'سکه‌دار', desc: '۵۰ سکه جمع کن', check: s => s.coinsEarned >= 50 },
];

const THEMES = [
  { id: 'forest', name: 'جنگل طلایی', price: 0, colors: ['#e9c46a', '#8fbb6c'] },
  { id: 'dawn', name: 'سپیده', price: 20, colors: ['#f2cf7a', '#a8b96a'] },
  { id: 'matcha', name: 'ماچا', price: 35, colors: ['#bfe08a', '#7fb07a'] },
  { id: 'caramel', name: 'کارامل', price: 50, colors: ['#f0b866', '#8a5a37'] },
  { id: 'honey', name: 'عسل', price: 65, colors: ['#f5c542', '#d1913a'] },
  { id: 'desert', name: 'کویر', price: 80, colors: ['#f2a65a', '#d97757'] },
  { id: 'ocean', name: 'اقیانوس', price: 100, colors: ['#e7d08a', '#4fb3a3'] },
  { id: 'rose', name: 'گل محمدی', price: 120, colors: ['#f0c9a8', '#d98c9c'] },
  { id: 'lavender', name: 'اسطوخودوس', price: 150, level: 3, colors: ['#e6d3a3', '#a98bd1'] },
  { id: 'aurora', name: 'شب قطبی', price: 200, level: 5, colors: ['#a8e6cf', '#6fa8dc'] },
];

const QUEST_ICONS = { listen: '🎧', plays: '🎵', finish: '🏆', unique: '🎼', tree: '🌳' };

/* ---------- tree growth (a Forest-like garden) ---------- */

const TREE_GOAL = 600;
const SESSION_IDLE_MS = 10 * 60 * 1000;

const TREE_STAGES = [
  { at: 0, name: 'دانه', coins: 2 },
  { at: 60, name: 'جوانه', coins: 6 },
  { at: 180, name: 'درخت جوان', coins: 12 },
  { at: 420, name: 'درخت کامل', coins: 20 },
  { at: 600, name: 'درخت شکوفه‌دار', coins: 32 },
];

const TREE_SVG = [
  '<svg viewBox="0 0 100 120" class="tree-svg"><ellipse cx="50" cy="112" rx="24" ry="5" fill="rgba(0,0,0,0.3)"/><path d="M50 112 L50 94" stroke="var(--brown)" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="89" rx="8" ry="9" fill="var(--green)"/></svg>',
  '<svg viewBox="0 0 100 120" class="tree-svg"><ellipse cx="50" cy="112" rx="26" ry="5" fill="rgba(0,0,0,0.3)"/><path d="M50 112 L50 84" stroke="var(--brown)" stroke-width="6" stroke-linecap="round"/><ellipse cx="38" cy="86" rx="13" ry="9" fill="var(--green)" transform="rotate(-20 38 86)"/><ellipse cx="62" cy="90" rx="13" ry="9" fill="var(--green-2)" transform="rotate(20 62 90)"/></svg>',
  '<svg viewBox="0 0 100 120" class="tree-svg"><ellipse cx="50" cy="112" rx="28" ry="6" fill="rgba(0,0,0,0.3)"/><path d="M50 112 L50 70" stroke="var(--brown)" stroke-width="8" stroke-linecap="round"/><circle cx="36" cy="68" r="14" fill="var(--green-2)"/><circle cx="64" cy="68" r="14" fill="var(--green-2)"/><circle cx="50" cy="56" r="20" fill="var(--green)"/></svg>',
  '<svg viewBox="0 0 100 120" class="tree-svg"><ellipse cx="50" cy="112" rx="30" ry="6" fill="rgba(0,0,0,0.3)"/><path d="M50 112 L50 62 M50 86 L38 74 M50 80 L63 70" stroke="var(--brown)" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="30" cy="60" r="15" fill="var(--green-2)"/><circle cx="70" cy="60" r="15" fill="var(--green-2)"/><circle cx="50" cy="46" r="24" fill="var(--green)"/><circle cx="50" cy="30" r="13" fill="var(--green)"/></svg>',
  '<svg viewBox="0 0 100 120" class="tree-svg"><ellipse cx="50" cy="112" rx="30" ry="6" fill="rgba(0,0,0,0.3)"/><path d="M50 112 L50 62 M50 86 L38 74 M50 80 L63 70" stroke="var(--brown)" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="30" cy="60" r="15" fill="var(--green-2)"/><circle cx="70" cy="60" r="15" fill="var(--green-2)"/><circle cx="50" cy="46" r="24" fill="var(--green)"/><circle cx="50" cy="30" r="13" fill="var(--green)"/><circle cx="40" cy="40" r="3.5" fill="var(--accent)"/><circle cx="60" cy="34" r="3.5" fill="var(--accent)"/><circle cx="55" cy="52" r="3" fill="var(--accent)"/><circle cx="34" cy="56" r="3" fill="var(--accent)"/><circle cx="68" cy="54" r="3" fill="var(--accent)"/></svg>',
];

const QUEST_TYPES = [
  {
    id: 'listen',
    options: [
      { goal: 300, title: '۵ دقیقه گوش بده', reward: 6 },
      { goal: 600, title: '۱۰ دقیقه گوش بده', reward: 10 },
      { goal: 1200, title: '۲۰ دقیقه گوش بده', reward: 18 },
      { goal: 1800, title: 'نیم ساعت گوش بده', reward: 25 },
      { goal: 2700, title: '۴۵ دقیقه گوش بده', reward: 36 },
    ],
  },
  {
    id: 'plays',
    options: [
      { goal: 2, title: '۲ آهنگ پخش کن', reward: 6 },
      { goal: 3, title: '۳ آهنگ پخش کن', reward: 8 },
      { goal: 5, title: '۵ آهنگ پخش کن', reward: 14 },
      { goal: 8, title: '۸ آهنگ پخش کن', reward: 20 },
    ],
  },
  {
    id: 'finish',
    options: [
      { goal: 1, title: 'یک آهنگ را کامل گوش بده', reward: 12 },
      { goal: 2, title: 'دو آهنگ را کامل گوش بده', reward: 20 },
      { goal: 3, title: 'سه آهنگ را کامل گوش بده', reward: 28 },
    ],
  },
  {
    id: 'unique',
    options: [
      { goal: 3, title: '۳ آهنگ متفاوت پخش کن', reward: 10 },
      { goal: 5, title: '۵ آهنگ متفاوت پخش کن', reward: 16 },
      { goal: 7, title: '۷ آهنگ متفاوت پخش کن', reward: 22 },
    ],
  },
  {
    id: 'tree',
    options: [
      { goal: 1, title: 'یک درخت را شکوفا کن', reward: 15 },
      { goal: 2, title: 'دو درخت را شکوفا کن', reward: 26 },
    ],
  },
];

const DAILY_QUEST_COUNT = 3;

const $ = id => document.getElementById(id);
const audio = $('audio');
const seek = $('seek');

let state = loadState();
let playlist = [];
let current = -1;
let lastTime = 0;
let toastTimer;
let saveTimer;
let errorCount = 0;

function defaultState() {
  return {
    totalSeconds: 0,
    tracksPlayed: [],
    tracksFinished: 0,
    streak: 0,
    lastDay: null,
    badges: [],
    coins: 0,
    coinsEarned: 0,
    quests: null,
    today: null,
    themes: ['forest'],
    activeTheme: 'forest',
    dailySeconds: 0,
    dailyPlays: 0,
    dailyFinishes: 0,
    dailyTracks: [],
    dailyTrees: 0,
    session: null,
    garden: [],
    gardenTotal: 0,
    artists: [],
    releases: [],
    seenReleases: [],
    lastReleasesCheck: 0,
    podcasts: [],
    podcastEpisodes: [],
    seenEpisodes: [],
    lastPodcastsCheck: 0,
  };
}

function loadState() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    saved = {};
  }
  return { ...defaultState(), ...saved };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked; the player keeps working without saving
  }
}

function normalizeThemeState() {
  const valid = THEMES.map(theme => theme.id);
  if (valid.indexOf(state.activeTheme) === -1) state.activeTheme = 'forest';
  state.themes = (state.themes || []).filter(id => valid.indexOf(id) !== -1);
  if (state.themes.indexOf('forest') === -1) state.themes.push('forest');
  if (state.themes.indexOf(state.activeTheme) === -1) state.themes.push(state.activeTheme);
}

function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveState, 4000);
}

function dayIndex(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}

function xpTotal() {
  return Math.floor(state.totalSeconds / 60) * XP_PER_MINUTE;
}

function levelOf(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function rankOf(level) {
  let title = RANKS[0].title;
  for (const rank of RANKS) {
    if (level >= rank.min) title = rank.title;
  }
  return title;
}

/* ---------- daily quests ---------- */

// Each day three quests are drawn from all the quest kinds, in a random order,
// so consecutive days rarely look the same.
function makeQuests(day) {
  const rnd = mulberry32(day * 7919);
  const pool = QUEST_TYPES.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const swap = pool[i];
    pool[i] = pool[j];
    pool[j] = swap;
  }

  return pool.slice(0, DAILY_QUEST_COUNT).map(type => {
    const option = type.options[Math.floor(rnd() * type.options.length)];
    return {
      key: type.id + '-' + day,
      type: type.id,
      title: option.title,
      reward: option.reward,
      goal: option.goal,
      progress: 0,
      claimed: false,
    };
  });
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function questProgress(type) {
  if (type === 'listen') return Math.floor(state.dailySeconds || 0);
  if (type === 'plays') return state.dailyPlays || 0;
  if (type === 'finish') return state.dailyFinishes || 0;
  if (type === 'unique') return (state.dailyTracks || []).length;
  if (type === 'tree') return state.dailyTrees || 0;
  return 0;
}

function rollDailyIfNeeded() {
  const today = dayIndex();
  if (state.today === today && state.quests) return false;
  state.today = today;
  state.quests = makeQuests(today);
  state.dailySeconds = 0;
  state.dailyPlays = 0;
  state.dailyFinishes = 0;
  state.dailyTracks = [];
  state.dailyTrees = 0;
  questSignature = '';
  return true;
}

// Missions also change at midnight while the app stays open, not only on the
// next launch: a timer and returning to the app both check the day.
function checkDayChange(notify) {
  if (!rollDailyIfNeeded()) return false;
  updateQuestProgress();
  saveState();
  renderStats();
  renderQuests();
  if (notify) showToast('مأموریت‌های امروز تازه شد');
  return true;
}

function updateQuestProgress() {
  if (!state.quests) return;
  for (const quest of state.quests) {
    quest.progress = Math.min(quest.goal, questProgress(quest.type));
  }
}

function claimQuest(quest) {
  if (quest.claimed || quest.progress < quest.goal) return;
  quest.claimed = true;
  state.coins += quest.reward;
  state.coinsEarned += quest.reward;
  saveState();
  showToast('مأموریت کامل شد! ' + quest.reward + ' سکه گرفتی');
  checkBadges();
  renderStats();
  renderQuests();
  renderShop();
}

/* ---------- streaks & badges ---------- */

function updateStreak() {
  const today = dayIndex();
  if (state.lastDay === today) return;
  state.streak = state.lastDay === today - 1 ? state.streak + 1 : 1;
  state.lastDay = today;
}

function checkBadges() {
  for (const badge of BADGES) {
    if (state.badges.indexOf(badge.id) === -1 && badge.check(state)) {
      state.badges.push(badge.id);
      showToast('نشان جدید: ' + badge.title);
      renderBadges();
    }
  }
}

/* ---------- xp ---------- */

function addListening(seconds) {
  checkDayChange(false);
  const before = levelOf(xpTotal());
  state.totalSeconds += seconds;
  state.dailySeconds = (state.dailySeconds || 0) + seconds;
  updateStreak();
  updateQuestProgress();
  checkBadges();
  saveSoon();
  const after = levelOf(xpTotal());
  if (after > before) showToast('به سطح ' + after + ' رسیدی!');
  growSession(seconds);
  renderStats();
  renderQuests();
}

function registerPlay() {
  checkDayChange(false);
  const track = playlist[current];
  if (!track) return;
  if (state.tracksPlayed.indexOf(track.name) === -1) state.tracksPlayed.push(track.name);
  const today = state.dailyTracks || (state.dailyTracks = []);
  const key = track.id || track.name;
  if (today.indexOf(key) === -1) today.push(key);
  state.dailyPlays = (state.dailyPlays || 0) + 1;
  errorCount = 0;
  updateQuestProgress();
  checkBadges();
  saveState();
  renderQuests();
}

function registerFinish() {
  checkDayChange(false);
  state.tracksFinished += 1;
  state.dailyFinishes = (state.dailyFinishes || 0) + 1;
  updateQuestProgress();
  checkBadges();
  saveState();
  renderQuests();
}

/* ---------- helpers ---------- */

function fmt(seconds) {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return m + ':' + s;
}

function extensionOf(name) {
  const match = /\.([^.]+)$/.exec(name);
  return match ? match[1].toLowerCase() : '';
}

function showToast(text) {
  const toast = $('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ---------- cover art ---------- */

async function loadCover(track, file) {
  if (typeof window.extractCover !== 'function') return;
  try {
    const cover = await window.extractCover(file);
    if (!cover) return;
    if (playlist.indexOf(track) === -1) return;
    if (track.coverUrl) URL.revokeObjectURL(track.coverUrl);
    track.coverBlob = cover;
    track.coverUrl = URL.createObjectURL(cover);
    if (playlist[current] === track) renderCover();
    renderPlaylist();
    saveTrackRecord(track, false);
  } catch {
    // a file without readable cover art simply keeps the default disc
  }
}

function renderCover() {
  const track = playlist[current];
  const art = $('coverArt');
  const cover = $('cover');

  if (track && track.coverUrl) {
    if (art.getAttribute('src') !== track.coverUrl) art.src = track.coverUrl;
    cover.classList.add('has-art');
  } else {
    art.removeAttribute('src');
    cover.classList.remove('has-art');
  }

  const name = track ? track.name.trim() : '';
  $('coverNote').textContent = name ? name.charAt(0).toUpperCase() : '♪';
}

/* ---------- garden ---------- */

let shownGrowStage = -1;

function treeSvg(stage) {
  const index = Math.max(0, Math.min(TREE_SVG.length - 1, stage));
  return TREE_SVG[index];
}

function stageIndexOf(seconds) {
  let stage = 0;
  for (let i = 0; i < TREE_STAGES.length; i++) {
    if (seconds >= TREE_STAGES[i].at) stage = i;
  }
  return stage;
}

function growSession(seconds) {
  if (!state.session) {
    state.session = { seconds: 0, started: dayIndex() };
    shownGrowStage = -1;
    renderGarden();
  }
  state.session.seconds += seconds;
  state.session.lastAt = Date.now();

  if (state.session.seconds >= TREE_GOAL) {
    finishSession(true);
    return;
  }
  renderGrowing();
}

function finishSession(completed) {
  const session = state.session;
  if (!session) return;
  state.session = null;
  shownGrowStage = -1;

  if (!session.seconds || session.seconds < 20) {
    saveState();
    renderGarden();
    return;
  }

  const stage = completed ? TREE_STAGES.length - 1 : stageIndexOf(session.seconds);
  const reward = TREE_STAGES[stage].coins;

  state.garden.push({ stage: stage, day: session.started });
  if (state.garden.length > 80) state.garden = state.garden.slice(-80);
  state.gardenTotal = (state.gardenTotal || 0) + 1;
  state.coins += reward;
  state.coinsEarned += reward;

  if (completed) {
    checkDayChange(false);
    state.dailyTrees = (state.dailyTrees || 0) + 1;
    updateQuestProgress();
    renderQuests();
  }

  saveState();
  showToast((completed ? 'درخت کامل شد! 🎉 ' : 'درخت ' + TREE_STAGES[stage].name + ' کاشته شد ') + '🪙 ' + reward);
  renderStats();
  renderShop();
  renderGarden();
}

function checkSessionIdle() {
  if (!state.session) return;
  if (Date.now() - (state.session.lastAt || 0) > SESSION_IDLE_MS) finishSession(false);
}

function renderGarden() {
  const scene = $('gardenTrees');
  scene.textContent = '';

  state.garden.slice(-14).forEach((tree, i) => {
    const el = document.createElement('div');
    el.className = 'garden-tree';
    el.style.left = (10 + (i * 27) % 80) + '%';
    el.style.bottom = (6 + (i % 3) * 5) + 'px';
    el.style.width = (24 + tree.stage * 8) + 'px';
    el.innerHTML = treeSvg(tree.stage);
    scene.appendChild(el);
  });

  if (state.session) {
    const stage = stageIndexOf(state.session.seconds);
    const grow = document.createElement('div');
    grow.className = 'garden-tree growing';
    grow.style.left = '50%';
    grow.style.bottom = '2px';
    grow.style.width = (36 + stage * 8) + 'px';
    grow.innerHTML = treeSvg(stage);
    scene.appendChild(grow);
    shownGrowStage = stage;
  }

  $('gardenCount').textContent = (state.gardenTotal || 0) + ' درخت کاشته‌شده';
  renderGrowing();
}

function renderGrowing() {
  const session = state.session;

  if (!session) {
    $('growStage').textContent = 'نهال جدید با پخش موزیک رشد می‌کند';
    $('growTime').textContent = '0:00 / ' + fmt(TREE_GOAL);
    $('growFill').style.width = '0%';
    $('growHint').textContent = 'دکمه‌ی پخش را بزن تا یک دانه کاشته شود';
    return;
  }

  const seconds = Math.min(TREE_GOAL, session.seconds);
  const stage = stageIndexOf(seconds);

  $('growStage').textContent = 'درخت فعلی: ' + TREE_STAGES[stage].name;
  $('growTime').textContent = fmt(seconds) + ' / ' + fmt(TREE_GOAL);
  $('growFill').style.width = (seconds / TREE_GOAL * 100) + '%';

  const leftMinutes = Math.max(0, Math.ceil((TREE_GOAL - seconds) / 60));
  $('growHint').textContent = leftMinutes > 0
    ? 'حدود ' + leftMinutes + ' دقیقه تا شکوفه دادن. اگر پخش ۱۰ دقیقه متوقف بماند، درخت همین‌جا کاشته می‌شود'
    : 'درخت آماده‌ی برداشت است';

  const grow = $('gardenTrees') ? $('gardenTrees').querySelector('.garden-tree.growing') : null;
  if (grow && shownGrowStage !== stage) {
    shownGrowStage = stage;
    grow.innerHTML = treeSvg(stage);
    grow.style.width = (36 + stage * 8) + 'px';
  }
}

/* ---------- rendering ---------- */

function renderStats() {
  const xp = xpTotal();
  const level = levelOf(xp);
  const inLevel = xp % XP_PER_LEVEL;
  $('level').textContent = level;
  $('rank').textContent = rankOf(level);
  $('coins').textContent = state.coins;
  $('streak').textContent = state.streak;
  $('xpFill').style.width = (inLevel / XP_PER_LEVEL * 100) + '%';
  $('xpText').textContent = (XP_PER_LEVEL - inLevel) + ' XP تا سطح بعد';
  $('levelRing').style.setProperty('--pct', inLevel / XP_PER_LEVEL * 100);
}

let questSignature = '';

function questsSignature() {
  return (state.quests || [])
    .map(q => q.key + ':' + Math.round(q.progress / q.goal * 100) + ':' + (q.claimed ? 1 : 0))
    .join('|');
}

function renderQuests() {
  const signature = questsSignature();
  if (signature === questSignature) return;
  questSignature = signature;

  const list = $('quests');
  list.textContent = '';
  const quests = state.quests || [];
  const done = quests.filter(q => q.claimed).length;
  $('questCount').textContent = done + ' از ' + quests.length + ' انجام شد';
  $('questDot').hidden = !quests.some(q => !q.claimed && q.progress >= q.goal);

  for (const quest of quests) {
    const li = document.createElement('li');
    li.className = 'quest' + (quest.claimed ? ' done' : '');

    const icon = document.createElement('div');
    icon.className = 'quest-icon';
    icon.textContent = quest.claimed ? '✅' : (QUEST_ICONS[quest.type] || '🎵');

    const text = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'quest-title';
    title.textContent = quest.title;
    const desc = document.createElement('div');
    desc.className = 'quest-desc';
    desc.textContent = quest.type === 'listen'
      ? fmt(quest.progress) + ' از ' + fmt(quest.goal) + ' · 🪙 ' + quest.reward
      : quest.progress + ' از ' + quest.goal + ' · 🪙 ' + quest.reward;
    text.appendChild(title);
    text.appendChild(desc);

    const btn = document.createElement('button');
    btn.type = 'button';
    if (quest.claimed) {
      btn.textContent = 'گرفته شد';
      btn.className = 'claimed';
      btn.disabled = true;
    } else if (quest.progress >= quest.goal) {
      btn.textContent = 'دریافت';
      btn.addEventListener('click', () => claimQuest(quest));
    } else {
      btn.textContent = Math.round(quest.progress / quest.goal * 100) + '%';
      btn.disabled = true;
    }

    const bar = document.createElement('div');
    bar.className = 'quest-bar';
    const fill = document.createElement('div');
    fill.style.width = Math.min(100, quest.progress / quest.goal * 100) + '%';
    bar.appendChild(fill);

    li.appendChild(icon);
    li.appendChild(text);
    li.appendChild(btn);
    li.appendChild(bar);
    list.appendChild(li);
  }
}

function renderShop() {
  const list = $('shop');
  list.textContent = '';
  for (const theme of THEMES) {
    const li = document.createElement('li');
    li.className = 'shop-item';

    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = 'linear-gradient(140deg, ' + theme.colors[0] + ', ' + theme.colors[1] + ')';

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = theme.name;

    const btn = document.createElement('button');
    btn.type = 'button';
    const owned = state.themes.indexOf(theme.id) !== -1;
    if (state.activeTheme === theme.id) {
      btn.textContent = 'فعال';
      btn.className = 'equipped';
      btn.disabled = true;
    } else if (owned) {
      btn.textContent = 'انتخاب';
      btn.addEventListener('click', () => applyTheme(theme.id));
    } else if (theme.level && levelOf(xpTotal()) < theme.level) {
      btn.textContent = 'سطح ' + theme.level;
      btn.disabled = true;
    } else {
      btn.textContent = theme.price + ' سکه';
      btn.disabled = state.coins < theme.price;
      btn.addEventListener('click', () => buyTheme(theme));
    }

    li.appendChild(swatch);
    li.appendChild(name);
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function renderBadges() {
  const list = $('badges');
  list.textContent = '';
  $('badgeCount').textContent = state.badges.length + ' از ' + BADGES.length;
  for (const badge of BADGES) {
    const li = document.createElement('li');
    li.className = state.badges.indexOf(badge.id) !== -1 ? 'badge unlocked' : 'badge';
    li.textContent = badge.title;
    const small = document.createElement('small');
    small.textContent = badge.desc;
    li.appendChild(small);
    list.appendChild(li);
  }
}

function renderHero() {
  const art = $('plArt');
  art.textContent = '';

  const covers = playlist.filter(track => track.coverUrl).slice(0, 4);
  art.dataset.count = String(covers.length);

  if (covers.length === 0) {
    const note = document.createElement('span');
    note.textContent = '♪';
    art.appendChild(note);
  } else {
    covers.forEach(track => {
      const cell = document.createElement('div');
      cell.className = 'pl-cell';
      const image = document.createElement('img');
      image.src = track.coverUrl;
      image.alt = '';
      cell.appendChild(image);
      art.appendChild(cell);
    });
  }

  const totalSeconds = playlist.reduce((sum, track) => sum + (track.duration || 0), 0);
  if (playlist.length === 0) {
    $('plCount').textContent = 'هنوز آهنگی نیست';
    return;
  }

  const parts = [playlist.length + ' آهنگ'];
  if (totalSeconds > 0) parts.push(Math.round(totalSeconds / 60) + ' دقیقه');
  $('plCount').textContent = parts.join(' · ');
}

function renderPlaylist() {
  const list = $('playlist');
  list.textContent = '';
  renderHero();

  if (playlist.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'track-empty';
    empty.textContent = 'پلی‌لیستت خالیه — با دکمه‌ی «افزودن آهنگ» از گوشی شروع کن';
    list.appendChild(empty);
    return;
  }

  playlist.forEach((track, i) => {
    const li = document.createElement('li');
    li.className = 'track';
    li.dataset.id = track.id || '';
    if (i === current) li.classList.add('is-current');
    if (i === current && !audio.paused) li.classList.add('is-playing');
    if (!track.url) li.classList.add('needs-add');

    const lead = document.createElement('span');
    lead.className = 'track-lead';
    if (i === current && !audio.paused) {
      lead.classList.add('bars');
      for (let b = 0; b < 3; b++) lead.appendChild(document.createElement('i'));
    } else {
      lead.textContent = String(i + 1).padStart(2, '0');
    }

    const thumb = document.createElement('div');
    thumb.className = 'track-thumb';
    if (track.coverUrl) {
      const image = document.createElement('img');
      image.src = track.coverUrl;
      image.alt = '';
      thumb.appendChild(image);
    } else {
      const name = track.name.trim();
      thumb.textContent = name ? name.charAt(0).toUpperCase() : '♪';
    }

    const body = document.createElement('div');
    body.className = 'track-body';
    const title = document.createElement('div');
    title.className = 'track-name';
    title.textContent = track.name;
    const sub = document.createElement('div');
    sub.className = 'track-sub';
    const format = extensionOf(track.fileName || track.name);
    sub.textContent = track.error ? 'پخش نمی‌شود' : (format || 'صوتی');
    body.appendChild(title);
    body.appendChild(sub);

    const time = document.createElement('span');
    time.className = 'track-time';
    time.textContent = track.duration ? fmt(track.duration) : '';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'track-del';
    remove.textContent = '✕';
    remove.setAttribute('aria-label', 'حذف');
    remove.addEventListener('click', event => {
      event.stopPropagation();
      removeTrack(i);
    });

    li.addEventListener('click', () => playTrack(i));
    li.appendChild(lead);
    li.appendChild(thumb);
    li.appendChild(body);
    li.appendChild(time);
    li.appendChild(remove);
    list.appendChild(li);
  });
}

/* ---------- track lengths ---------- */

let durationQueue = [];
let durationRunning = false;

function queueDuration(track) {
  if (!track || track.duration || !track.url) return;
  durationQueue.push(track);
  runDurationQueue();
}

function readDuration(url) {
  return new Promise((resolve, reject) => {
    const probe = document.createElement('audio');
    probe.preload = 'metadata';

    const timer = setTimeout(() => {
      finish();
      reject(new Error('timeout'));
    }, 8000);

    function finish() {
      clearTimeout(timer);
      probe.removeAttribute('src');
    }

    probe.addEventListener('loadedmetadata', () => {
      const value = probe.duration;
      finish();
      resolve(value);
    });

    probe.addEventListener('error', () => {
      finish();
      reject(new Error('cannot read length'));
    });

    probe.src = url;
  });
}

async function runDurationQueue() {
  if (durationRunning) return;
  durationRunning = true;

  while (durationQueue.length) {
    const track = durationQueue.shift();
    if (!track.duration && track.url) {
      try {
        const duration = await readDuration(track.url);
        if (duration > 0 && isFinite(duration)) {
          track.duration = duration;
          saveTrackRecord(track, false);
          const row = document.querySelector('#playlist li[data-id="' + track.id + '"] .track-time');
          if (row) row.textContent = fmt(duration);
          renderHero();
        }
      } catch {
        // a file whose length cannot be read stays without a time
      }
    }
    await new Promise(resolve => setTimeout(resolve, 120));
  }

  durationRunning = false;
}

function renderNow() {
  const track = playlist[current];
  $('trackTitle').textContent = track ? track.name : 'هیچ آهنگی انتخاب نشده';
  if (track) {
    const meta = track.error
      ? track.error
      : (track.url ? 'مدت: ' + fmt(audio.duration) : 'این فایل در حافظه ذخیره نشده؛ دوباره اضافه‌اش کن');
    $('trackMeta').textContent = meta;
  } else {
    $('trackMeta').textContent = 'یک آهنگ اضافه کن و پخش کن';
  }

  const playing = !audio.paused && !!audio.src;
  $('playPause').classList.toggle('is-playing', playing);
  $('cover').classList.toggle('playing', playing);
  $('eq').classList.toggle('on', playing);
  $('gardenScene').classList.toggle('playing', playing);
  renderCover();
}

function updateTime() {
  const duration = audio.duration;
  $('curTime').textContent = fmt(audio.currentTime);
  $('durTime').textContent = fmt(duration);
  const pct = isFinite(duration) && duration > 0 ? Math.min(100, audio.currentTime / duration * 100) : 0;
  seek.style.setProperty('--pct', pct);
}

function setStatus(text, isInfo) {
  const status = $('playerStatus');
  status.textContent = text;
  status.className = 'player-status' + (isInfo ? ' info' : '');
}

/* ---------- playback ---------- */

function playTrack(i) {
  const track = playlist[i];
  if (!track) return;
  if (!track.url) {
    setStatus('این آهنگ فقط اسمش ذخیره شده. دوباره از گوشی اضافه‌اش کن.', true);
    return;
  }
  current = i;
  audio.src = track.url;
  lastTime = 0;
  state.lastTrackId = track.id || null;
  saveState();
  setStatus('', false);
  audio.play().then(() => {
    registerPlay();
  }).catch(() => {
    handleTrackError(track);
  });
  renderPlaylist();
  renderNow();
  updateMediaSession();
}

function handleTrackError(track) {
  track.error = 'این فایل پخش نمی‌شود. احتمالاً فرمت پشتیبانی نمی‌شود.';
  track.unsupported = true;
  setStatus('پخش نشد: ' + track.name + '. برای موزیک، mp3 یا m4a انتخاب کن.');
  renderPlaylist();
  errorCount += 1;
  const playable = playlist.filter(t => t.url).length;
  if (errorCount < playable && playlist.length > 1) {
    setTimeout(next, 1200);
  }
}

function togglePlay() {
  if (current === -1) {
    const first = playlist.findIndex(t => t.url);
    if (first !== -1) {
      playTrack(first);
    } else {
      setStatus('اول یک آهنگ اضافه کن.', true);
      showView('playlist');
    }
    return;
  }
  if (audio.paused) {
    audio.play().catch(() => setStatus('پخش نشد. فرمت فایل را بررسی کن (mp3 یا m4a).'));
  } else {
    audio.pause();
  }
}

function next() {
  if (!playlist.length) return;
  playTrack((current + 1) % playlist.length);
}

function prev() {
  if (!playlist.length) return;
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  playTrack(current <= 0 ? playlist.length - 1 : current - 1);
}

function removeTrack(i) {
  const wasCurrent = i === current;
  const track = playlist[i];
  if (track && track.url) URL.revokeObjectURL(track.url);
  if (track && track.coverUrl) URL.revokeObjectURL(track.coverUrl);
  playlist.splice(i, 1);
  if (wasCurrent) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    current = -1;
    renderNow();
  } else if (i < current) {
    current -= 1;
  }
  removeStoredTrack(track ? track.id : null);
  renderPlaylist();
}

function saveTracks() {
  // kept as a no-op name for older call sites; the playlist lives in IndexedDB now
}

function newTrackId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function saveTrackRecord(track, showErrors) {
  if (!window.MusicStore || !track.blob) return;
  window.MusicStore.put({
    id: track.id,
    name: track.name,
    fileName: track.fileName,
    type: track.type,
    addedAt: track.addedAt,
    duration: track.duration || 0,
    blob: track.blob,
    cover: track.coverBlob || null,
  }).catch(() => {
    if (showErrors) {
      setStatus('حافظه‌ی دستگاه برای ذخیره‌ی این فایل کافی نبود؛ بعد از بستن اپ باید دوباره اضافه‌اش کنی.', true);
    }
  });
}

function removeStoredTrack(id) {
  if (!window.MusicStore || !id) return;
  window.MusicStore.remove(id).catch(() => {});
}

async function restorePlaylist() {
  if (!window.MusicStore) {
    renderPlaylist();
    return;
  }

  try {
    const records = await window.MusicStore.getAll();
    records.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));

    for (const record of records) {
      const blob = record.blob || null;
      const track = {
        id: record.id,
        name: record.name,
        fileName: record.fileName,
        type: record.type,
        addedAt: record.addedAt,
        duration: record.duration || 0,
        blob: blob,
        url: blob ? URL.createObjectURL(blob) : null,
        coverBlob: record.cover || null,
        coverUrl: record.cover ? URL.createObjectURL(record.cover) : null,
        unsupported: false,
      };
      playlist.push(track);
      queueDuration(track);
    }
  } catch {
    setStatus('خواندن پلی‌لیست ذخیره‌شده ممکن نشد.', true);
  }

  const lastIndex = playlist.findIndex(track => track.id && track.id === state.lastTrackId);
  if (lastIndex !== -1 && playlist[lastIndex].url) {
    current = lastIndex;
    audio.src = playlist[lastIndex].url;
  }

  renderPlaylist();
  renderNow();
}

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const track = playlist[current];
  if (!track) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.name,
    artist: 'Music Quest',
    album: 'پلی‌لیست من',
  });
  navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const action = (name, handler) => {
    try {
      navigator.mediaSession.setActionHandler(name, handler);
    } catch {
      // this action is not supported here
    }
  };
  action('play', togglePlay);
  action('pause', togglePlay);
  action('nexttrack', next);
  action('previoustrack', prev);
  action('seekto', details => {
    if (details.seekTime != null) audio.currentTime = details.seekTime;
  });
}

function applyTheme(id) {
  state.activeTheme = id;
  document.body.dataset.theme = id;
  saveState();
  renderShop();
}

function buyTheme(theme) {
  if (state.coins < theme.price) return;
  state.coins -= theme.price;
  state.themes.push(theme.id);
  saveState();
  showToast('تم «' + theme.name + '» باز شد!');
  applyTheme(theme.id);
  renderStats();
  renderShop();
}

/* ---------- followed artists & new releases ---------- */

const ITUNES_BASE = 'https://itunes.apple.com';
const RELEASE_REFRESH_MS = 60 * 60 * 1000;

// Apple's catalogue does not answer from Iran, so new releases come from
// Deezer's public API first and MusicBrainz (open, no region lock) after it.
const DEEZER_BASE = 'https://api.deezer.com';
const MB_BASE = 'https://musicbrainz.org/ws/2';
const COVER_ART_BASE = 'https://coverartarchive.org';
const MB_GAP_MS = 1100;
const MB_SKIP_TYPES = ['Compilation', 'Live', 'Remix', 'Interview', 'Mixtape/Street', 'DJ-mix', 'Demo', 'Spokenword'];

let releasesBusy = false;
let highlightIds = [];
let releaseEngine = '';
let mbLastCall = 0;

function itunesUrl(params) {
  const query = new URLSearchParams(Object.assign({ country: 'US' }, params)).toString();
  return ITUNES_BASE + (params.id ? '/lookup?' : '/search?') + query;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('http ' + response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function fetchJsonp(url) {
  return new Promise((resolve, reject) => {
    const name = 'mqJsonp' + Math.random().toString(36).slice(2, 8);
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('timeout'));
    }, 10000);

    function cleanup() {
      clearTimeout(timer);
      delete window[name];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[name] = data => {
      cleanup();
      resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('jsonp failed'));
    };
    script.src = url + '&callback=' + name;
    document.head.appendChild(script);
  });
}

async function itunes(params) {
  const url = itunesUrl(params);
  try {
    return await fetchJson(url);
  } catch {
    return await fetchJsonp(url);
  }
}

function bestArtistMatch(artists, name) {
  const target = normalizeName(name);
  const list = (artists || []).filter(item => item && item.id && item.name);
  for (const item of list) {
    if (normalizeName(item.name) === target) return item;
  }
  for (const item of list) {
    const title = normalizeName(item.name);
    if (title && target && (title.indexOf(target) !== -1 || target.indexOf(title) !== -1)) return item;
  }
  return list[0] || null;
}

// Deezer's API answers a plain request where CORS allows it and a JSONP call
// everywhere else, which is what makes it usable from a phone browser.
async function deezer(path) {
  const url = DEEZER_BASE + path;
  let data;
  try {
    data = await fetchJson(url);
  } catch {
    data = await fetchJsonp(url + (url.indexOf('?') === -1 ? '?' : '&') + 'output=jsonp');
  }
  if (!data || data.error) throw new Error('deezer refused');
  return data;
}

async function deezerReleases(artist) {
  if (!artist.deezerId) {
    const found = await deezer('/search/artist?q=' + encodeURIComponent(artist.name) + '&limit=10');
    const best = bestArtistMatch(found.data, artist.name);
    if (!best) throw new Error('artist not found');
    artist.deezerId = best.id;
    artist.resolvedName = best.name || artist.name;
  }

  const albums = await deezer('/artist/' + encodeURIComponent(artist.deezerId) + '/albums?limit=100');
  const list = (albums.data || [])
    .filter(album => album.title)
    .filter(album => !album.record_type || album.record_type === 'album'
      || album.record_type === 'ep' || album.record_type === 'single')
    .sort((a, b) => dateValue(b.release_date) - dateValue(a.release_date))
    .slice(0, 4);

  return list.map(album => ({
    id: 'r' + album.id,
    artistId: artist.id,
    title: album.title,
    artist: artist.resolvedName || artist.name,
    date: album.release_date || '',
    art: album.cover_big || album.cover_medium || album.cover || '',
    url: album.link || '',
  }));
}

// MusicBrainz asks for at most one request a second, so calls are spaced out.
async function mbGet(path) {
  const wait = mbLastCall + MB_GAP_MS - Date.now();
  if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
  mbLastCall = Date.now();
  return fetchJson(MB_BASE + path + (path.indexOf('?') === -1 ? '?' : '&') + 'fmt=json');
}

// Browse does not sort by date, so a prolific artist needs a second page for
// the newest release to be among the results.
async function mbReleaseGroups(artistId) {
  const id = encodeURIComponent(artistId);
  const first = await mbGet('/release-group?artist=' + id + '&limit=100');
  let groups = first['release-groups'] || [];
  const total = first['release-group-count'] || 0;
  if (total > groups.length) {
    const more = await mbGet('/release-group?artist=' + id + '&limit=100&offset=' + groups.length);
    groups = groups.concat(more['release-groups'] || []);
  }
  return groups;
}

async function mbReleases(artist) {
  if (!artist.mbId) {
    const found = await mbGet('/artist?query=' + encodeURIComponent(artist.name) + '&limit=10');
    const best = bestArtistMatch(found.artists, artist.name);
    if (!best) throw new Error('artist not found');
    artist.mbId = best.id;
    artist.resolvedName = best.name || artist.name;
  }

  const groups = await mbReleaseGroups(artist.mbId);
  const list = groups
    .filter(group => group.title)
    .filter(group => !(group['secondary-types'] || []).some(type => MB_SKIP_TYPES.indexOf(type) !== -1))
    .sort((a, b) => dateValue(b['first-release-date']) - dateValue(a['first-release-date']))
    .slice(0, 4);

  return list.map(group => ({
    id: 'rm' + group.id,
    artistId: artist.id,
    title: group.title,
    artist: artist.resolvedName || artist.name,
    date: group['first-release-date'] || '',
    art: COVER_ART_BASE + '/release-group/' + group.id + '/front-250',
    url: 'https://musicbrainz.org/release-group/' + group.id,
  }));
}

function runReleaseEngine(engine, artist) {
  return engine === 'deezer' ? deezerReleases(artist) : mbReleases(artist);
}

// The catalogue that answered last is tried first; when it stops answering the
// other one takes over on the same artist, so one blocked host breaks nothing.
async function artistReleases(artist) {
  const engines = releaseEngine === 'musicbrainz'
    ? ['musicbrainz', 'deezer']
    : ['deezer', 'musicbrainz'];

  let firstError = null;
  for (const engine of engines) {
    try {
      const list = await runReleaseEngine(engine, artist);
      releaseEngine = engine;
      return list;
    } catch (error) {
      if (!firstError) firstError = error;
      if (releaseEngine === engine) releaseEngine = '';
    }
  }
  throw firstError || new Error('no catalogue answered');
}

/* ---------- sending a release to the Telegram bot ---------- */

const TELEGRAM_BOT = 'spotifysavesbot';

// The bot works from text, so it gets the artist and the song name.
function sendToTelegram(release) {
  const artist = (release.artist || '').trim();
  const song = (release.trackName || release.title || '').trim();
  const text = [artist, song].filter(Boolean).join(' - ');

  if (!text) {
    showToast('نام این آلبوم در دسترس نیست');
    return;
  }

  window.location.href = 'https://t.me/' + TELEGRAM_BOT + '?text=' + encodeURIComponent(text);
}

function timeAgo(iso) {
  if (!iso) return 'تاریخ نامشخص';
  const time = new Date(iso).getTime();
  if (!isFinite(time)) return 'تاریخ نامشخص';

  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 0) return 'به‌زودی';
  if (minutes < 1) return 'همین حالا';
  if (minutes < 60) return minutes + ' دقیقه پیش';

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + ' ساعت پیش';

  const days = Math.floor(hours / 24);
  if (days < 30) return days + ' روز پیش';

  const months = Math.floor(days / 30);
  if (months < 12) return months + ' ماه پیش';

  return Math.floor(months / 12) + ' سال پیش';
}

function updateNewDot() {
  const seen = state.seenReleases || [];
  const fresh = (state.releases || []).filter(release => seen.indexOf(release.id) === -1).length;
  const dot = $('newDot');
  if (dot) dot.hidden = fresh === 0;
}

function markReleasesSeen() {
  const seen = state.seenReleases || [];
  highlightIds = (state.releases || [])
    .filter(release => seen.indexOf(release.id) === -1)
    .map(release => release.id);
  state.seenReleases = (state.releases || []).map(release => release.id);
  saveState();
  updateNewDot();
}

function renderArtists() {
  const list = $('artistChips');
  if (!list) return;
  list.textContent = '';

  if (!state.artists.length) {
    const li = document.createElement('li');
    li.className = 'chips-empty';
    li.textContent = 'هنوز کسی را دنبال نمی‌کنی';
    list.appendChild(li);
    return;
  }

  state.artists.forEach(artist => {
    const li = document.createElement('li');
    li.className = 'artist-chip';

    const name = document.createElement('span');
    name.textContent = artist.name;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '✕';
    remove.setAttribute('aria-label', 'حذف');
    remove.addEventListener('click', () => {
      state.artists = state.artists.filter(item => item.id !== artist.id);
      state.releases = (state.releases || []).filter(release => release.artistId !== artist.id);
      saveState();
      renderArtists();
      renderReleases();
      updateNewDot();
    });

    li.appendChild(name);
    li.appendChild(remove);
    list.appendChild(li);
  });
}

function renderReleases() {
  const list = $('newReleases');
  if (!list) return;
  list.textContent = '';

  const releases = state.releases || [];
  if (!releases.length) {
    const empty = document.createElement('li');
    empty.className = 'release-empty';
    empty.textContent = state.artists.length
      ? 'چیزی پیدا نشد؛ یک‌بار بروزرسانی را بزن'
      : 'اول یک خواننده دنبال کن تا تازه‌ترین کارهایش اینجا بیاید';
    list.appendChild(empty);
  } else {
    releases.forEach(release => {
      const li = document.createElement('li');
      li.className = 'release';

      const art = document.createElement('div');
      art.className = 'release-art';
      if (release.art) {
        const image = document.createElement('img');
        image.src = release.art;
        image.alt = '';
        image.loading = 'lazy';
        // Cover Art Archive answers 404 for a release without a cover.
        image.addEventListener('error', () => {
          image.remove();
          art.textContent = '♪';
        });
        art.appendChild(image);
      } else {
        art.textContent = '♪';
      }

      const body = document.createElement('div');
      body.className = 'release-body';

      const name = document.createElement('div');
      name.className = 'release-name';
      name.textContent = release.title;

      const meta = document.createElement('div');
      meta.className = 'release-meta';
      meta.textContent = release.artist + ' · ' + timeAgo(release.date);

      body.appendChild(name);
      body.appendChild(meta);

      if (highlightIds.indexOf(release.id) !== -1) {
        const badge = document.createElement('span');
        badge.className = 'release-new';
        badge.textContent = 'جدید';
        body.appendChild(badge);
      }

      li.appendChild(art);
      li.appendChild(body);

      if (release.url || release.title) {
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'release-open';
        open.textContent = 'تلگرام';
        open.addEventListener('click', () => sendToTelegram(release));
        li.appendChild(open);
      }

      list.appendChild(li);
    });
  }

  const status = $('newStatus');
  if (status) {
    status.textContent = state.lastReleasesCheck
      ? 'آخرین بررسی: ' + timeAgo(new Date(state.lastReleasesCheck).toISOString())
      : 'برای دیدن تازه‌ها بروزرسانی را بزن';
  }
}

async function refreshReleases() {
  if (releasesBusy) return;

  const status = $('newStatus');

  if (!state.artists.length) {
    renderReleases();
    if (status) status.textContent = 'اول یک خواننده یا بند را دنبال کن.';
    return;
  }

  releasesBusy = true;
  const button = $('refreshBtn');
  if (button) button.disabled = true;
  if (status) status.textContent = 'در حال بررسی تازه‌ها...';

  let failed = 0;
  const results = [];

  for (const artist of state.artists) {
    try {
      const list = await artistReleases(artist);
      results.push.apply(results, list);
    } catch {
      failed += 1;
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  const unique = [];
  const known = {};
  for (const release of results) {
    if (known[release.id]) continue;
    known[release.id] = true;
    unique.push(release);
  }
  unique.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (unique.length) {
    state.releases = unique;
    state.lastReleasesCheck = Date.now();
    saveState();
  }

  releasesBusy = false;
  if (button) button.disabled = false;

  updateNewDot();
  renderArtists();
  renderReleases();

  if (failed && failed === state.artists.length && status) {
    status.textContent = 'به کاتالوگ‌ها وصل نشد؛ اینترنت یا فیلترشکن را بررسی کن و دوباره بروزرسانی را بزن.';
  }
}

/* ---------- followed podcasts & their new episodes ---------- */

const PODCAST_REFRESH_MS = 60 * 60 * 1000;
const CASTBOX_BASE = 'https://castbox.fm';
const CASTBOX_BOT = 'castboxtomp3bot';

// Castbox pages are plain HTML, so they are read through a CORS proxy when the
// browser refuses a direct request; the first route that answers wins.
const PAGE_PROXIES = [
  url => url,
  url => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url),
  url => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url),
];

let podcastsBusy = false;
let prepareBusy = false;
let podcastHighlight = [];
let linkTargetId = null;

function art300(url) {
  return (url || '').replace(/\d+x\d+bb/, '300x300bb');
}

function dateValue(text) {
  if (!text) return 0;
  const time = new Date(String(text).replace(' ', 'T')).getTime();
  return isFinite(time) ? time : 0;
}

function shortHash(text) {
  let hash = 5381;
  const value = String(text || '');
  for (let i = 0; i < value.length; i++) hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}

function xmlText(node, names) {
  for (const name of names) {
    const found = node.getElementsByTagName(name);
    if (found.length) {
      const value = (found[0].textContent || '').trim();
      if (value) return value;
    }
  }
  return '';
}

// A podcast feed (RSS or Atom) read with the browser's own XML parser: Apple's
// episode lookup answers 403 for some regions, so the feed is the real source.
function readFeed(text, feedArt) {
  const doc = new DOMParser().parseFromString(text, 'text/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('bad feed');

  let art = '';
  const images = doc.getElementsByTagName('itunes:image');
  if (images.length) art = images[0].getAttribute('href') || '';
  if (!art) {
    const imageNodes = doc.getElementsByTagName('image');
    if (imageNodes.length) {
      const urls = imageNodes[0].getElementsByTagName('url');
      if (urls.length) art = (urls[0].textContent || '').trim();
    }
  }
  art = art300(art || feedArt || '');

  const items = [];
  let nodes = doc.getElementsByTagName('item');
  if (!nodes.length) nodes = doc.getElementsByTagName('entry');
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const title = xmlText(node, ['title']) || 'بدون نام';

    let link = xmlText(node, ['link']);
    if (!link) {
      const links = node.getElementsByTagName('link');
      if (links.length) link = links[0].getAttribute('href') || '';
    }
    if (!link) {
      const enclosures = node.getElementsByTagName('enclosure');
      if (enclosures.length) link = enclosures[0].getAttribute('url') || '';
    }

    items.push({
      key: xmlText(node, ['guid', 'id']) || link || title,
      title: title,
      date: xmlText(node, ['pubDate', 'published', 'updated', 'dc:date']),
      art: art,
      link: link,
    });
  }
  return items;
}

async function feedItems(url, feedArt) {
  try {
    const data = await fetchJson('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url));
    if (data && data.status === 'ok' && (data.items || []).length) {
      const art = art300((data.feed && data.feed.image) || feedArt || '');
      return data.items.map((item, index) => ({
        key: item.guid || item.link || String(index),
        title: item.title || 'بدون نام',
        date: item.pubDate || '',
        art: art,
        link: item.link || (item.enclosure && item.enclosure.link) || '',
      }));
    }
  } catch {
    // the feed service is busy or rate limited; the feed itself is read next
  }

  const text = await fetchText(url, '');
  return readFeed(text, feedArt);
}

function bestPodcastMatch(results, name) {
  const target = normalizeName(name);
  const podcasts = (results || []).filter(item => item.collectionId);

  for (const item of podcasts) {
    if (normalizeName(item.collectionName) === target) return item;
  }
  for (const item of podcasts) {
    const title = normalizeName(item.collectionName);
    if (title && target && (title.indexOf(target) !== -1 || target.indexOf(title) !== -1)) return item;
  }
  return podcasts[0] || null;
}

// Apple only searches podcasts when the request says media=podcast; without that
// the search stays in music and finds nothing for a podcast name.
async function findPodcast(name) {
  const data = await itunes({ term: name, media: 'podcast', entity: 'podcast', limit: 10 });
  const best = bestPodcastMatch(data.results, name);
  if (best) return best;

  const loose = await itunes({ term: name, media: 'podcast', limit: 10 });
  return bestPodcastMatch(loose.results, name);
}

async function podcastEpisodeList(podcast) {
  if (!podcast.itunesId || !podcast.feedUrl) {
    const best = await findPodcast(podcast.name);
    if (!best) throw new Error('podcast not found');
    podcast.itunesId = best.collectionId;
    podcast.resolvedName = best.collectionName || podcast.name;
    podcast.feedUrl = best.feedUrl || '';
    if (!podcast.art) podcast.art = art300(best.artworkUrl600 || best.artworkUrl100 || '');
    if (!podcast.feedUrl) throw new Error('podcast has no feed');
  }

  const items = await feedItems(podcast.feedUrl, podcast.art);
  return items
    .map(item => ({
      id: 'e' + podcast.id + '-' + shortHash(item.key),
      podcastId: podcast.id,
      podcast: podcast.resolvedName || podcast.name,
      title: item.title,
      date: dateValue(item.date) ? new Date(dateValue(item.date)).toISOString() : '',
      art: item.art || art300(podcast.art || ''),
      url: item.link || '',
      castbox: '',
    }))
    .sort((a, b) => dateValue(b.date) - dateValue(a.date))
    .slice(0, 4);
}

function updatePodcastDot() {
  const seen = state.seenEpisodes || [];
  const fresh = (state.podcastEpisodes || []).filter(episode => seen.indexOf(episode.id) === -1).length;
  const dot = $('podcastDot');
  if (dot) dot.hidden = fresh === 0;
}

function markPodcastsSeen() {
  const seen = state.seenEpisodes || [];
  podcastHighlight = (state.podcastEpisodes || [])
    .filter(episode => seen.indexOf(episode.id) === -1)
    .map(episode => episode.id);
  state.seenEpisodes = (state.podcastEpisodes || []).map(episode => episode.id).slice(-400);
  saveState();
  updatePodcastDot();
}

function renderPodcasts() {
  const list = $('podcastChips');
  if (!list) return;
  list.textContent = '';

  if (!state.podcasts.length) {
    const li = document.createElement('li');
    li.className = 'chips-empty';
    li.textContent = 'هنوز پادکستی دنبال نمی‌کنی';
    list.appendChild(li);
    return;
  }

  state.podcasts.forEach(podcast => {
    const li = document.createElement('li');
    li.className = 'artist-chip';

    const name = document.createElement('span');
    name.textContent = podcast.name;
    li.appendChild(name);

    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'chip-link' + (podcast.castbox ? ' has-link' : '');
    link.textContent = '🔗';
    link.setAttribute('aria-label', 'لینک کست‌باکس');
    link.addEventListener('click', () => openLinkEditor(podcast.id));
    li.appendChild(link);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '✕';
    remove.setAttribute('aria-label', 'حذف');
    remove.addEventListener('click', () => {
      state.podcasts = state.podcasts.filter(item => item.id !== podcast.id);
      state.podcastEpisodes = (state.podcastEpisodes || [])
        .filter(episode => episode.podcastId !== podcast.id);
      saveState();
      renderPodcasts();
      renderPodcastEpisodes();
      updatePodcastDot();
    });
    li.appendChild(remove);

    list.appendChild(li);
  });
}

function openLinkEditor(id) {
  const podcast = state.podcasts.filter(item => item.id === id)[0];
  if (!podcast) return;
  linkTargetId = id;
  $('castboxFor').textContent = 'لینک کست‌باکس «' + podcast.name + '»';
  $('castboxInput').value = podcast.castbox || '';
  $('castboxEditor').hidden = false;
  $('castboxInput').focus();
}

function closeLinkEditor() {
  linkTargetId = null;
  const editor = $('castboxEditor');
  if (editor) editor.hidden = true;
}

function saveLinkEditor() {
  const podcast = state.podcasts.filter(item => item.id === linkTargetId)[0];
  if (!podcast) {
    closeLinkEditor();
    return;
  }

  const value = $('castboxInput').value.trim();
  if (value && value.indexOf('castbox.fm/') === -1) {
    showToast('این لینک کست‌باکس نیست');
    return;
  }

  podcast.castbox = value;
  for (const episode of state.podcastEpisodes || []) {
    if (episode.podcastId === podcast.id) episode.castbox = '';
  }
  saveState();
  closeLinkEditor();
  renderPodcasts();
  showToast(value ? 'لینک کست‌باکس ذخیره شد' : 'لینک کست‌باکس پاک شد');
}

async function fetchText(url, mustInclude) {
  let lastError = null;
  for (const build of PAGE_PROXIES) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(build(url), { signal: controller.signal });
      if (!response.ok) throw new Error('http ' + response.status);
      const text = await response.text();
      if (!text) throw new Error('empty page');
      if (mustInclude && text.indexOf(mustInclude) === -1) throw new Error('unexpected page');
      return text;
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('no page');
}

function normalizeName(text) {
  let value = text || '';
  try {
    value = decodeURIComponent(value);
  } catch {
    // a broken escape sequence is kept as it is
  }
  return value.toLowerCase().replace(/[^0-9a-z\u0600-\u06ff]+/g, '');
}

function castboxLinks(doc, kind) {
  const links = [];
  doc.querySelectorAll('a[href*="/' + kind + '/"]').forEach(anchor => {
    const href = anchor.getAttribute('href') || '';
    if (href.indexOf('/' + kind + '/') === -1) return;
    const full = href.indexOf('http') === 0
      ? href
      : CASTBOX_BASE + (href.charAt(0) === '/' ? href : '/' + href);
    if (links.indexOf(full) === -1) links.push(full);
  });
  return links;
}

function slugOf(link, kind) {
  return link.replace(new RegExp('^.*/' + kind + '/'), '').replace(/-id\d+.*$/, '');
}

async function findCastboxChannel(podcast) {
  const html = await fetchText(CASTBOX_BASE + '/podcasts/' + encodeURIComponent(podcast.name), 'castbox');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const links = castboxLinks(doc, 'channel');
  if (!links.length) return '';

  const target = normalizeName(podcast.name);
  for (const link of links) {
    if (normalizeName(slugOf(link, 'channel')) === target) return link;
  }
  return links[0];
}

// Episode links are filled in the background after a refresh: one Castbox page
// per podcast, matched against the episode titles.
async function cacheCastboxEpisodes(podcast) {
  if (!podcast.castbox) return;

  const pending = (state.podcastEpisodes || [])
    .filter(episode => episode.podcastId === podcast.id && !episode.castbox);
  if (!pending.length) return;

  const html = await fetchText(podcast.castbox, 'castbox');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const links = castboxLinks(doc, 'episode');
  if (!links.length) return;

  let changed = false;
  for (const episode of pending) {
    const target = normalizeName(episode.title);
    for (const link of links) {
      if (normalizeName(slugOf(link, 'episode')) === target) {
        episode.castbox = link;
        changed = true;
        break;
      }
    }
  }

  if (changed) {
    saveState();
    renderPodcastEpisodes();
  }
}

async function prepareCastboxLinks() {
  if (prepareBusy) return;
  prepareBusy = true;

  for (const podcast of state.podcasts) {
    if (!podcast.castbox) {
      await resolveCastboxChannel(podcast).catch(() => '');
    }
    if (podcast.castbox) {
      try {
        await cacheCastboxEpisodes(podcast);
      } catch {
        // the proxy is unavailable right now; the channel link is used instead
      }
    }
    await new Promise(resolve => setTimeout(resolve, 400));
  }

  prepareBusy = false;
}

async function resolveCastboxChannel(podcast) {
  if (podcast.castbox) return podcast.castbox;
  const channel = await findCastboxChannel(podcast).catch(() => '');
  if (channel) {
    podcast.castbox = channel;
    saveState();
    renderPodcasts();
  }
  return channel;
}

function sendPodcastToTelegram(episode) {
  const podcast = state.podcasts.filter(item => item.id === episode.podcastId)[0];
  if (!podcast) {
    showToast('این پادکست دیگر دنبال نمی‌شود');
    return;
  }

  const open = link => {
    window.location.href = 'https://t.me/' + CASTBOX_BOT + '?text=' + encodeURIComponent(link);
  };

  // A matched episode link is what the bot expects; a known channel link is the
  // best fallback, since Castbox then opens the newest episode itself.
  if (episode.castbox) {
    open(episode.castbox);
    return;
  }
  if (podcast.castbox) {
    open(podcast.castbox);
    return;
  }

  const status = $('podcastStatus');
  if (status) status.textContent = 'در حال پیدا کردن لینک کست‌باکس…';

  resolveCastboxChannel(podcast).then(link => {
    if (status) status.textContent = '';
    if (!link) {
      showToast('لینک کست‌باکس پیدا نشد؛ با 🔗 اضافه‌اش کن');
      openLinkEditor(podcast.id);
      return;
    }
    open(link);
  }).catch(() => {
    if (status) status.textContent = '';
    showToast('لینک کست‌باکس پیدا نشد؛ با 🔗 اضافه‌اش کن');
    openLinkEditor(podcast.id);
  });
}

async function refreshPodcasts() {
  if (podcastsBusy) return;

  const status = $('podcastStatus');

  if (!state.podcasts.length) {
    renderPodcastEpisodes();
    if (status) status.textContent = 'اول یک پادکست را دنبال کن.';
    return;
  }

  podcastsBusy = true;
  const button = $('podcastRefreshBtn');
  if (button) button.disabled = true;
  if (status) status.textContent = 'در حال بررسی قسمت‌های تازه…';

  let failed = 0;
  const missing = [];
  const noFeed = [];
  const results = [];

  for (const podcast of state.podcasts) {
    try {
      const list = await podcastEpisodeList(podcast);
      results.push.apply(results, list);
    } catch (error) {
      failed += 1;
      if (error && error.message === 'podcast not found') missing.push(podcast.name);
      if (error && error.message === 'podcast has no feed') noFeed.push(podcast.name);
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  const previous = {};
  for (const episode of state.podcastEpisodes || []) previous[episode.id] = episode;

  const unique = [];
  const known = {};
  for (const episode of results) {
    if (known[episode.id]) continue;
    known[episode.id] = true;
    if (previous[episode.id] && previous[episode.id].castbox) {
      episode.castbox = previous[episode.id].castbox;
    }
    unique.push(episode);
  }
  unique.sort((a, b) => dateValue(b.date) - dateValue(a.date));

  state.lastPodcastsCheck = Date.now();
  if (unique.length) state.podcastEpisodes = unique;
  saveState();

  podcastsBusy = false;
  if (button) button.disabled = false;

  updatePodcastDot();
  renderPodcasts();
  renderPodcastEpisodes();

  if (missing.length && status) {
    status.textContent = 'در کاتالوگ اپل پیدا نشد: ' + missing.join('، ')
      + ' — اسم انگلیسی و کامل پادکست را بنویس و اگر لازم شد حذفش کن و دوباره اضافه کن.';
  } else if (noFeed.length && status) {
    status.textContent = 'فید قابل خواندن ندارد: ' + noFeed.join('، ');
  } else if (failed && failed === state.podcasts.length && status) {
    status.textContent = 'اتصال به سرویس پادکست برقرار نشد؛ اینترنت را بررسی کن و دوباره بروزرسانی را بزن.';
  }

  if (state.podcasts.length) {
    setTimeout(() => prepareCastboxLinks(), 1200);
  }
}

function renderPodcastEpisodes() {
  const list = $('podcastEpisodes');
  if (!list) return;
  list.textContent = '';

  const episodes = state.podcastEpisodes || [];
  if (!episodes.length) {
    const empty = document.createElement('li');
    empty.className = 'release-empty';
    empty.textContent = state.podcasts.length
      ? 'چیزی پیدا نشد؛ یک‌بار بروزرسانی را بزن'
      : 'اول یک پادکست را دنبال کن تا قسمت‌های تازه‌اش اینجا بیاید';
    list.appendChild(empty);
  }

  for (const episode of episodes) {
    const li = document.createElement('li');
    li.className = 'release';

    const art = document.createElement('div');
    art.className = 'release-art';
    if (episode.art) {
      const image = document.createElement('img');
      image.src = episode.art;
      image.alt = '';
      image.loading = 'lazy';
      art.appendChild(image);
    } else {
      art.textContent = '🎙️';
    }

    const body = document.createElement('div');
    body.className = 'release-body';

    const name = document.createElement('div');
    name.className = 'release-name';
    name.textContent = episode.title;

    const meta = document.createElement('div');
    meta.className = 'release-meta';
    meta.textContent = episode.podcast + ' · ' + timeAgo(episode.date);

    body.appendChild(name);
    body.appendChild(meta);

    if (podcastHighlight.indexOf(episode.id) !== -1) {
      const badge = document.createElement('span');
      badge.className = 'release-new';
      badge.textContent = 'جدید';
      body.appendChild(badge);
    }

    li.appendChild(art);
    li.appendChild(body);

    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'release-open';
    open.textContent = 'کست‌باکس';
    open.addEventListener('click', () => sendPodcastToTelegram(episode));
    li.appendChild(open);

    list.appendChild(li);
  }

  const status = $('podcastStatus');
  if (status) {
    status.textContent = state.lastPodcastsCheck
      ? 'آخرین بررسی: ' + timeAgo(new Date(state.lastPodcastsCheck).toISOString())
      : 'برای دیدن قسمت‌های تازه بروزرسانی را بزن';
  }
}

/* ---------- views ---------- */

function showView(name) {
  document.querySelectorAll('.view').forEach(view => {
    view.classList.toggle('active', view.id === 'view-' + name);
  });
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.view === name);
  });
  window.scrollTo(0, 0);

  if (name === 'artists') {
    markReleasesSeen();
    renderReleases();
    if (state.artists.length && Date.now() - (state.lastReleasesCheck || 0) > RELEASE_REFRESH_MS) {
      refreshReleases();
    }
  }

  if (name === 'podcasts') {
    markPodcastsSeen();
    renderPodcastEpisodes();
    if (state.podcasts.length && Date.now() - (state.lastPodcastsCheck || 0) > PODCAST_REFRESH_MS) {
      refreshPodcasts();
    }
  }
}

/* ---------- events ---------- */

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => showView(tab.dataset.view));
});

const viewsContainer = $('views');
let swipeStart = null;

viewsContainer.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) {
    swipeStart = null;
    return;
  }

  if (event.target.closest('button, a, input, textarea, select, audio, [contenteditable="true"]')) {
    swipeStart = null;
    return;
  }

  const activeTab = document.querySelector('.tab.active');
  if (!activeTab) return;

  const touch = event.touches[0];
  swipeStart = {
    x: touch.clientX,
    y: touch.clientY,
    view: activeTab.dataset.view,
    axis: null,
  };
}, { passive: true });

viewsContainer.addEventListener('touchmove', event => {
  if (!swipeStart || event.touches.length !== 1) return;

  const touch = event.touches[0];
  const dx = touch.clientX - swipeStart.x;
  const dy = touch.clientY - swipeStart.y;
  if (!swipeStart.axis && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    swipeStart.axis = 'x';
  } else if (!swipeStart.axis && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
    swipeStart.axis = 'y';
  }

  if (swipeStart.axis === 'x') event.preventDefault();
}, { passive: false });

viewsContainer.addEventListener('touchend', event => {
  if (!swipeStart || !event.changedTouches.length) {
    swipeStart = null;
    return;
  }

  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStart.x;
  const dy = touch.clientY - swipeStart.y;
  const startView = swipeStart.view;
  swipeStart = null;

  if (Math.abs(dx) < 60 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;

  const tabs = Array.from(document.querySelectorAll('.tab'));
  const currentIndex = tabs.findIndex(tab => tab.dataset.view === startView);
  if (currentIndex < 0) return;

  // Reverse the swipe direction: right advances, left goes back.
  const nextIndex = dx > 0 ? currentIndex + 1 : currentIndex - 1;
  if (nextIndex >= 0 && nextIndex < tabs.length) showView(tabs[nextIndex].dataset.view);
}, { passive: true });

viewsContainer.addEventListener('touchcancel', () => {
  swipeStart = null;
}, { passive: true });

$('addBtn').addEventListener('click', () => $('fileInput').click());

$('playAllBtn').addEventListener('click', () => {
  const first = playlist.findIndex(track => track.url);
  if (first === -1) {
    setStatus('اول یک آهنگ اضافه کن.', true);
    return;
  }
  playTrack(first);
  showView('player');
});

$('followForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const input = $('artistInput');
  const name = input.value.trim();
  if (!name) return;

  const already = state.artists.some(artist => artist.name.toLowerCase() === name.toLowerCase());
  if (already) {
    showToast('این خواننده از قبل دنبال می‌شود');
    return;
  }

  const button = form.querySelector('button');
  if (button) button.disabled = true;

  const artist = {
    id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: name,
    deezerId: null,
    mbId: null,
    addedAt: Date.now(),
  };

  try {
    await artistReleases(artist);
  } catch {
    if (button) button.disabled = false;
    showToast('«' + name + '» پیدا نشد؛ اسم را انگلیسی و کامل بنویس یا اتصال را بررسی کن');
    return;
  }

  if (button) button.disabled = false;
  state.artists.push(artist);
  input.value = '';
  input.blur();
  saveState();
  renderArtists();
  showToast('«' + (artist.resolvedName || name) + '» دنبال شد');
  refreshReleases();
});

$('refreshBtn').addEventListener('click', () => refreshReleases());

$('podcastForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const input = $('podcastInput');
  const name = input.value.trim();
  if (!name) return;

  const already = state.podcasts.some(podcast => podcast.name.toLowerCase() === name.toLowerCase());
  if (already) {
    showToast('این پادکست از قبل دنبال می‌شود');
    return;
  }

  const button = form.querySelector('button');
  if (button) button.disabled = true;

  let best = null;
  try {
    best = await findPodcast(name);
  } catch {
    best = null;
  }

  if (button) button.disabled = false;

  if (!best) {
    showToast('«' + name + '» در کاتالوگ اپل پیدا نشد؛ اسم را انگلیسی و کامل بنویس');
    return;
  }

  state.podcasts.push({
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: best.collectionName || name,
    itunesId: best.collectionId,
    resolvedName: best.collectionName || name,
    feedUrl: best.feedUrl || '',
    art: art300(best.artworkUrl600 || best.artworkUrl100 || ''),
    castbox: '',
    addedAt: Date.now(),
  });
  input.value = '';
  input.blur();
  saveState();
  renderPodcasts();
  showToast('«' + (best.collectionName || name) + '» دنبال شد');
  refreshPodcasts();
});

$('podcastRefreshBtn').addEventListener('click', () => refreshPodcasts());
$('castboxSave').addEventListener('click', saveLinkEditor);
$('castboxCancel').addEventListener('click', closeLinkEditor);

$('fileInput').addEventListener('change', event => {
  for (const file of event.target.files) {
    const ext = extensionOf(file.name);
    const track = {
      id: newTrackId(),
      name: file.name.replace(/\.[^.]+$/, ''),
      fileName: file.name,
      type: file.type,
      addedAt: Date.now(),
      blob: file,
      url: URL.createObjectURL(file),
      unsupported: !audio.canPlayType(file.type) && !audio.canPlayType('audio/' + ext),
    };
    playlist.push(track);
    saveTrackRecord(track, true);
    loadCover(track, file);
    queueDuration(track);
  }
  event.target.value = '';
  renderPlaylist();
  if (current === -1 && playlist.length) {
    setStatus('آهنگ ذخیره شد. دکمه پخش را بزن.', true);
  }
});

$('playPause').addEventListener('click', togglePlay);
$('next').addEventListener('click', next);
$('prev').addEventListener('click', prev);

// Tapping anywhere on the disc should also toggle playback.
$('cover').addEventListener('click', event => {
  if (event.target.closest('#playPause')) return;
  togglePlay();
});

audio.addEventListener('play', () => {
  renderNow();
  renderPlaylist();
  updateMediaSession();
  updateLockScreenTitle();
});

audio.addEventListener('pause', () => {
  renderNow();
  renderPlaylist();
  updateMediaSession();
  updateLockScreenTitle();
});

audio.addEventListener('ended', () => {
  registerFinish();
  next();
});

audio.addEventListener('loadedmetadata', () => {
  if (isFinite(audio.duration)) seek.max = audio.duration;
  updateTime();
  renderNow();
});

audio.addEventListener('timeupdate', () => {
  const delta = audio.currentTime - lastTime;
  lastTime = audio.currentTime;
  if (!audio.paused && delta > 0 && delta < 2) {
    addListening(delta);
  }
  seek.value = audio.currentTime;
  updateTime();
});

audio.addEventListener('error', () => {
  const track = playlist[current];
  if (track && audio.error) handleTrackError(track);
});

seek.addEventListener('input', () => {
  audio.currentTime = Number(seek.value);
  lastTime = audio.currentTime;
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveState();
  } else {
    document.title = 'Music Quest';
    checkDayChange(true);
  }
});

// A fallback for the lock screen when Media Session is not available:
// iOS shows the page title as the now-playing text.
function updateLockScreenTitle() {
  if ('mediaSession' in navigator) return;
  const track = playlist[current];
  document.title = track && !audio.paused ? track.name + ' · Music Quest' : 'Music Quest';
}

if (window.matchMedia) {
  const lockScreenQuery = window.matchMedia('(display-mode: standalone)');
  if (lockScreenQuery.addEventListener) lockScreenQuery.addEventListener('change', updateLockScreenTitle);
}

/* ---------- start ---------- */

normalizeThemeState();

if (rollDailyIfNeeded()) {
  updateQuestProgress();
  saveState();
} else {
  updateQuestProgress();
}

// The playlist itself now comes from IndexedDB (see restorePlaylist);
// this clears the old name-only list kept by earlier versions.
try {
  localStorage.removeItem(STORAGE_KEY + ':tracks');
} catch {
  // nothing to clean up
}

checkSessionIdle();
applyTheme(state.activeTheme);
setupMediaSession();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
renderStats();
renderQuests();
renderShop();
renderBadges();
renderPlaylist();
renderGarden();
renderArtists();
renderReleases();
updateNewDot();
renderPodcasts();
renderPodcastEpisodes();
updatePodcastDot();
renderNow();
restorePlaylist();
setInterval(() => {
  checkDayChange(true);
  checkSessionIdle();
}, 20000);

if (state.artists.length && Date.now() - (state.lastReleasesCheck || 0) > 6 * 60 * 60 * 1000) {
  setTimeout(() => refreshReleases(), 2500);
}

if (state.podcasts.length && Date.now() - (state.lastPodcastsCheck || 0) > PODCAST_REFRESH_MS) {
  setTimeout(() => refreshPodcasts(), 5000);
}

if (state.podcasts.length) {
  setTimeout(() => prepareCastboxLinks(), 12000);
}
