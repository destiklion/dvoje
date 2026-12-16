const STORE = 'dvoje.v1';
const APP_VERSION = '2026.12.12';
const APP_BUILD = 48;
const VAPID_PUBLIC_KEY = 'BKG0UDeR4GWKFrMBN8HNb_w41up7RF8GP1M_4UDbTdXEu2WEFVcLTAzPqtPYg9iUFC1c-8R2lHFES1s69d5df_4';
const PUSH_FLAG = 'dvoje.push';

let audioContext = null;

function ensureAudio() {
  try {
    if (!audioContext) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audioContext = new Ctor();
    }
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  } catch (error) {
    return null;
  }
}

function tone(freq, endFreq, duration, type, volume, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume || 0.04, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function playSound(name) {
  if (!state.sound) return;
  if (!ensureAudio()) return;
  switch (name) {
    case 'tap':
      tone(540, 380, 0.09, 'sine', 0.045);
      break;
    case 'love':
      tone(660, 520, 0.12, 'triangle', 0.05);
      tone(880, 700, 0.12, 'sine', 0.03, 0.05);
      break;
    case 'poop':
      tone(180, 90, 0.2, 'sine', 0.06);
      tone(120, 70, 0.16, 'triangle', 0.03, 0.05);
      break;
    case 'sparkle':
      [880, 1174, 1568].forEach((freq, index) => tone(freq, freq, 0.14, 'sine', 0.035, index * 0.05));
      break;
    case 'success':
      [523, 659, 784].forEach((freq, index) => tone(freq, freq, 0.14, 'sine', 0.04, index * 0.07));
      break;
    case 'error':
      tone(240, 160, 0.2, 'sawtooth', 0.03);
      break;
    case 'delete':
      tone(300, 180, 0.16, 'triangle', 0.035);
      break;
    case 'pop':
      tone(420, 640, 0.07, 'sine', 0.04);
      break;
    case 'tick':
      tone(320, 280, 0.045, 'sine', 0.018);
      break;
    case 'fart':
      tone(95, 55, 0.45, 'sawtooth', 0.06);
      tone(60, 40, 0.5, 'square', 0.02, 0.02);
      break;
    case 'unlock':
      [392, 523, 659].forEach((freq, index) => tone(freq, freq, 0.12, 'sine', 0.04, index * 0.06));
      break;
    default:
      break;
  }
}

function themeFlash() {
  const flash = document.createElement('div');
  flash.className = 'theme-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 800);
}

function burstHearts(button, emoji, count) {
  const rect = button.getBoundingClientRect();
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = emoji;
    heart.style.left = rect.left + rect.width / 2 + 'px';
    heart.style.top = rect.top + rect.height / 2 + 'px';
    heart.style.setProperty('--dx', Math.round(Math.random() * 120 - 60) + 'px');
    heart.style.animationDelay = i * 35 + 'ms';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1300);
  }
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const on = (selector, event, handler) => {
  const node = $(selector);
  if (node) node.addEventListener(event, handler);
  return node;
};
const j = (...parts) => parts.flat(Infinity).join('');

const pad = (n) => String(n).padStart(2, '0');
const iso = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseISO = (s) => {
  const parts = String(s).split('-').map(Number);
  return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
};
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);

const numberFmt = new Intl.NumberFormat('ru-RU');
const dateShort = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const dateFull = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const weekdayFmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const formatFull = (date) => dateFull.format(date).replace(' г.', '');

const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function pluralWord(n, forms) {
  const abs = Math.abs(n);
  const n10 = abs % 10;
  const n100 = abs % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
}

function plural(n, forms) {
  return numberFmt.format(n) + ' ' + pluralWord(n, forms);
}

const COUNTERS = {
  hug: { emoji: '🤗', label: 'обнимашки' },
  kiss: { emoji: '💋', label: 'поцелуи' },
  love: { emoji: '❤️', label: '«люблю»' },
};

const MOODS = ['🥰', '😂', '🌅', '🍕', '🎬', '✈️', '🌙', '✨', '🏡', '🎁'];
const DATE_EMOJI = ['🎂', '💍', '✈️', '🎓', '🏠', '🎄', '🌷', '🎉', '🐾', '❤️', '🍽️', '🎶'];
const DEFAULT_MOOD = '✨';
const REACTIONS = ['❤️', '🔥', '😂', '😍'];
const CHECKIN_MOODS = ['🥰', '😊', '😐', '😴', '🥲'];
const LOCK_KEY = 'dvoje.lock';
const LOCK_REMEMBER_KEY = 'dvoje.lock.until';
const LOCK_REMEMBER_MS = 365 * 24 * 60 * 60 * 1000;

const QUESTIONS = [
  'Каким был самый счастливый день за последний месяц?',
  'Что ты хочешь, чтобы мы сделали вместе в этом году?',
  'За что ты благодарен(на) мне сегодня?',
  'Какой момент из нашей истории ты пересматриваешь чаще всего?',
  'Что тебе сейчас нужно от меня больше всего?',
  'Какой фильм или сериал нам стоит посмотреть вместе?',
  'Где ты хочешь проснуться вместе хотя бы раз?',
  'Что в тебе изменилось с тех пор, как мы познакомились?',
  'Какая мелочь от меня делает твой день лучше?',
  'О чём ты мечтал(а), но пока никому не рассказывал(а)?',
  'Какой у нас был самый смешной провал?',
  'Что бы ты хотел(а) повторить из первых месяцев?',
  'Каким ты видишь наше обычное утро через пять лет?',
  'Что мы давно откладываем и пора уже сделать?',
  'За что ты ценишь наших друзей?',
  'Что тебе помогает, когда становится тяжело?',
  'Какой запах, звук или место напоминает тебе обо мне?',
  'Что было самым неожиданным в наших отношениях?',
  'Как мы можем сделать следующий месяц ярче?',
  'Кого из наших близких стоит навестить вместе?',
  'Что ты хотел(а) бы сказать себе пять лет назад?',
  'Какая у нас самая сильная команда в делах?',
  'Что тебе нравится в том, как мы ссоримся и миримся?',
  'Какой подарок запомнился тебе больше всего?',
  'Где нам стоит встретить следующую годовщину?',
  'Что мы можем сделать полезного для нас двоих уже на этой неделе?',
  'Какая музыка у тебя связана со мной?',
  'Что тебе важно слышать от меня чаще?',
  'Если бы у нас был свободный день без дел — как бы мы его провели?',
  'За что ты любишь нашу жизнь именно такой, какая она есть?',
];

const DATE_IDEAS = [
  { emoji: '🧺', title: 'Пикник без телефонов', text: 'Плед, фрукты и пара часов, когда никто не смотрит в экран.' },
  { emoji: '🍝', title: 'Одно блюдо на двоих', text: 'Выберите рецепт посложнее и готовьте вместе, не торопясь.' },
  { emoji: '🎬', title: 'Кино дома', text: 'Плед, попкорн и фильм, который давно откладывали.' },
  { emoji: '🚶', title: 'Новый район', text: 'Пойдите гулять туда, где ещё не были, и найдите лучшую кофейню.' },
  { emoji: '🥐', title: 'Завтрак в постель', text: 'Кто-то готовит, кто-то выбирает музыку. Потом меняетесь.' },
  { emoji: '🎲', title: 'Вечер настолок', text: 'Одна игра, немного азарта и договорённость не обижаться.' },
  { emoji: '📷', title: 'Фотосессия', text: 'Погуляйте и снимите 10 кадров, которые потом распечатаете.' },
  { emoji: '🚆', title: 'Электричка в незнакомый город', text: 'Билеты до ближайшего города, где вы ещё не гуляли.' },
  { emoji: '🕯️', title: 'Вечер воспоминаний', text: 'Достаньте старые фото и расскажите историю каждого.' },
  { emoji: '🌅', title: 'Встретить закат', text: 'Найдите точку с видом и просто посидите рядом.' },
  { emoji: '🛁', title: 'Спа-вечер дома', text: 'Маски, тёплый свет и никаких дел до утра.' },
  { emoji: '📚', title: 'Книжный и кофе', text: 'Выберите друг другу книгу по обложке и обсудите за чашкой.' },
  { emoji: '🎧', title: 'Плейлист друг для друга', text: 'Соберите по 10 песен о вас и послушайте по очереди.' },
  { emoji: '✉️', title: 'Письмо на будущее', text: 'Напишите друг другу письмо и откройте через год.' },
  { emoji: '🍕', title: 'Свидание-сюрприз', text: 'Один выбирает место, второй — десерт. Без спойлеров.' },
];

const STICKER_PACKS = [
  {
    id: 'bunny', name: 'Зайки', emoji: '🐰',
    stickers: [
      { id: 'bunny-hug', src: 'stickers/bunny-hug.svg', caption: 'Обнимаю' },
      { id: 'bunny-miss', src: 'stickers/bunny-miss.svg', caption: 'Скучаю' },
      { id: 'bunny-kiss', src: 'stickers/bunny-kiss.svg', caption: 'Целую' },
      { id: 'bunny-sleep', src: 'stickers/bunny-sleep.svg', caption: 'Спокойной ночи' },
    ],
  },
  {
    id: 'cat', name: 'Котики', emoji: '🐱',
    stickers: [
      { id: 'cat-love', src: 'stickers/cat-love.svg', caption: 'Люблю' },
      { id: 'cat-laugh', src: 'stickers/cat-laugh.svg', caption: 'Ахаха' },
      { id: 'cat-grumpy', src: 'stickers/cat-grumpy.svg', caption: 'Ну всё' },
      { id: 'cat-sleep', src: 'stickers/cat-sleep.svg', caption: 'Сплю' },
    ],
  },
  {
    id: 'fun', name: 'Настроение', emoji: '✨',
    stickers: [
      { id: 'fun-fart', src: 'stickers/fun-fart.svg', caption: 'Пук!' },
      { id: 'fun-pizza', src: 'stickers/fun-pizza.svg', caption: 'Хочу пиццу' },
      { id: 'fun-party', src: 'stickers/fun-party.svg', caption: 'Ура!' },
      { id: 'fun-letter', src: 'stickers/fun-letter.svg', caption: 'Письмо тебе' },
    ],
  },
];

const STICKER_ALIASES = {
  'bunny-carrot': 'bunny-hug',
  'bunny-flowers': 'bunny-kiss',
  'love-heart': 'cat-love',
  'love-love': 'cat-love',
  'love-ring': 'fun-letter',
  'love-letter': 'fun-letter',
  'love-rose': 'fun-letter',
  'love-fire': 'fun-party',
  'fun-poop': 'fun-fart',
  'fun-laugh': 'cat-laugh',
  'fun-crazy': 'cat-grumpy',
};

const CHAT_THEMES = [
  { id: 'default', name: 'Стандарт', desc: 'Тёплый светлый', className: 'theme-default' },
  { id: 'night', name: 'Ночь', desc: 'Тёмный и уютный', className: 'theme-night' },
  { id: 'sakura', name: 'Сакура', desc: 'Розовый и нежный', className: 'theme-sakura' },
  { id: 'mint', name: 'Мята', desc: 'Свежий и спокойный', className: 'theme-mint' },
];

function allStickers() {
  return STICKER_PACKS.flatMap((pack) => pack.stickers.map((sticker) => ({ ...sticker, pack: pack.id })));
}

function stickerById(id) {
  const direct = allStickers().find((sticker) => sticker.id === id);
  if (direct) return direct;
  const alias = STICKER_ALIASES[id];
  return alias ? allStickers().find((sticker) => sticker.id === alias) || null : null;
}

const SYNC_DEFAULTS = {
  url: 'https://bvoyxvpuozhqgicwhyvo.supabase.co',
  key: 'sb_publishable_2v6wOG4DUXHkQCKbp56qoQ_Bucj5DWC',
};

const COMPLIMENTS = [
  'Ты — моя любимая привычка.',
  'С тобой даже обычный вторник становится событием.',
  'Мне нравится, как звучит твой смех.',
  'Я выбирал бы тебя в каждой версии этой жизни.',
  'Ты делаешь мир тише и теплее одновременно.',
  'Мне хорошо просто от того, что ты рядом.',
  'Твои сообщения я перечитываю.',
  'Ты — лучшее, что случилось со мной без плана.',
  'С тобой я дома, где бы мы ни были.',
  'Мне нравится, как ты рассказываешь о том, что любишь.',
  'Ты умеешь быть нежностью и штормом сразу.',
  'Я скучаю даже по твоим паузам.',
  'Ты — причина, по которой я улыбаюсь в телефон.',
  'Мне нравится твой вкус во всём: от музыки до людей.',
  'Рядом с тобой я становлюсь спокойнее и смелее.',
  'Ты — мой любимый человек и лучший собеседник.',
  'Я бы всё равно выбрал этот день, если бы прожил его снова.',
  'Твоя очередь выбирать фильм — и это тоже про любовь.',
  'Ты красивая даже в 7 утра и без кофе.',
  'Мне нравится, что мы можем молчать вместе.',
  'Ты — моя самая тёплая мысль перед сном.',
  'Спасибо, что ты есть. Просто так.',
  'Ты — тот человек, которому хочется рассказать всё первым.',
  'Мне нравится, как ты держишь мою руку.',
  'Ты — моё «наконец-то».',
  'В тебе столько света, что хватает на двоих.',
  'Ты делаешь меня лучше без просьб и лекций.',
  'С тобой хочется строить планы и не бояться.',
  'Ты — моя любимая часть каждого дня.',
  'Мне нравится, что у нас всё по-настоящему.',
];

function blankState() {
  return {
    version: 1,
    me: '',
    partner: '',
    start: '',
    theme: 'auto',
    accent: 'rose',
    sound: true,
    kawaii: false,
    role: 'me',
    chatTheme: 'default',
    chatSeenAt: 0,
    deviceId: uid(),
    profileUpdatedAt: 0,
    counters: {},
    checkins: {},
    poops: {},
    wishes: [],
    memories: [],
    messages: [],
    jar: { goal: 0, goalUpdatedAt: 0, entries: [] },
    quarrels: {},
    counterRevisions: { quarrels: {}, offenses: { me: {}, partner: {} } },
    offenses: { me: {}, partner: {} },
    nuts: [],
    lastSeen: {},
    answers: [],
    checkinLog: [],
    places: [],
    lastRead: {},
    versions: {},
    dates: [],
    plans: [],
    day: { date: '', compliment: 0 },
    sync: { url: '', key: '', code: '', enabled: false, lastVersion: 0, lastSyncAt: 0 },
    createdAt: Date.now(),
  };
}

function normalizeEntities(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object' && item.id)
    .map((item) => ({
      ...item,
      updatedAt: Number(item.updatedAt) || Number(item.createdAt) || 0,
      deleted: Boolean(item.deleted),
      reactions: item.reactions && typeof item.reactions === 'object' ? item.reactions : {},
      photoUrl: typeof item.photoUrl === 'string' ? item.photoUrl : '',
      photo: Boolean(item.photo || item.photoUrl),
    }));
}

function normalizeDeviceCounts(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    const value = Math.max(0, Number(raw[key]) || 0);
    if (value) out[key] = value;
  }
  return out;
}

function normalizeVersions(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    const entry = raw[key];
    if (!entry || typeof entry !== 'object') continue;
    out[key] = { build: Number(entry.build) || 0, at: Number(entry.at) || 0 };
  }
  return out;
}

function normalizeTimestamps(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    const value = Number(raw[key]) || 0;
    if (value > 0) out[key] = value;
  }
  return out;
}

function normalizeGalleryItem(item) {
  if (!item || !item.id) return null;
  const url = String(item.url || '');
  return {
    id: String(item.id),
    kind: item.kind === 'video' ? 'video' : 'photo',
    url,
    thumb: String(item.thumb || ''),
    enc: Boolean(item.enc),
    local: Boolean(item.local) || (!url && !item.enc),
    caption: String(item.caption || '').slice(0, 120),
    mime: String(item.mime || (item.kind === 'video' ? 'video/mp4' : 'image/jpeg')),
    duration: Number(item.duration) || 0,
    updatedAt: Number(item.updatedAt) || 0,
  };
}

function normalizeGallery(list) {
  return (Array.isArray(list) ? list : []).map(normalizeGalleryItem).filter(Boolean);
}

function normalizeNuts(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry) => entry && typeof entry === 'object' && entry.id)
    .map((entry) => ({
      id: String(entry.id).slice(0, 7),
      count: Math.max(0, Number(entry.count) || (Number(entry.me) || 0) + (Number(entry.partner) || 0)),
      updatedAt: Number(entry.updatedAt) || 0,
    }));
}

function normalizeJar(raw) {
  const jar = raw && typeof raw === 'object' ? raw : {};
  return {
    goal: Math.max(0, Number(jar.goal) || 0),
    goalUpdatedAt: Number(jar.goalUpdatedAt) || 0,
    entries: normalizeEntities(jar.entries),
  };
}

function normalize(raw) {
  const base = blankState();
  if (!raw || typeof raw !== 'object') return base;
  const deviceId = typeof raw.deviceId === 'string' && raw.deviceId ? raw.deviceId : base.deviceId;
  const rawCounters = raw.counters && typeof raw.counters === 'object' ? raw.counters : {};
  const legacy = ['hug', 'kiss', 'love'].some((key) => typeof rawCounters[key] === 'number');
  const poops = {};
  if (raw.poops && typeof raw.poops === 'object') {
    for (const device of Object.keys(raw.poops)) {
      const entry = raw.poops[device];
      if (!entry || typeof entry !== 'object') continue;
      poops[device] = {
        count: Math.max(0, Number(entry.count) || 0),
        startedAt: Number(entry.startedAt) || 0,
      };
    }
  }
  if (!poops[deviceId] && raw.poop && Number(raw.poop.count)) {
    poops[deviceId] = {
      count: Math.max(0, Number(raw.poop.count) || 0),
      startedAt: Number(raw.poop.startedAt) || 0,
    };
  }
  const counters = {};
  if (legacy) {
    counters[deviceId] = {
      hug: Number(rawCounters.hug) || 0,
      kiss: Number(rawCounters.kiss) || 0,
      love: Number(rawCounters.love) || 0,
    };
  } else {
    for (const key of Object.keys(rawCounters)) {
      const part = rawCounters[key];
      if (!part || typeof part !== 'object') continue;
      counters[key] = {
        hug: Number(part.hug) || 0,
        kiss: Number(part.kiss) || 0,
        love: Number(part.love) || 0,
      };
    }
  }
  return {
    ...base,
    ...raw,
    deviceId,
    theme: ['auto', 'light', 'dark'].includes(raw.theme) ? raw.theme : 'auto',
    accent: ['rose', 'lilac', 'ocean'].includes(raw.accent) ? raw.accent : 'rose',
    sound: raw.sound !== false,
    kawaii: Boolean(raw.kawaii),
    role: raw.role === 'partner' ? 'partner' : 'me',
    chatTheme: ['default', 'night', 'sakura', 'mint'].includes(raw.chatTheme) ? raw.chatTheme : 'default',
    chatSeenAt: Number(raw.chatSeenAt) || 0,
    poops,
    profileUpdatedAt: Number(raw.profileUpdatedAt) || 0,
    counters,
    checkins: raw.checkins && typeof raw.checkins === 'object' ? raw.checkins : {},
    wishes: normalizeEntities(raw.wishes),
    memories: normalizeEntities(raw.memories).map((item) => ({
      ...item,
      gallery: normalizeGallery(item.gallery),
      photoCaption: String(item.photoCaption || '').slice(0, 120),
      tags: Array.isArray(item.tags) ? item.tags.map((tag) => String(tag).slice(0, 24)).filter(Boolean).slice(0, 8) : [],
    })),
    dates: normalizeEntities(raw.dates),
    plans: normalizeEntities(raw.plans),
    messages: normalizeEntities(raw.messages),
    jar: normalizeJar(raw.jar),
    quarrels: normalizeDeviceCounts(raw.quarrels),
    counterRevisions: normalizeCounterRevisions(raw.counterRevisions),
    offenses: {
      me: normalizeDeviceCounts(raw.offenses && raw.offenses.me),
      partner: normalizeDeviceCounts(raw.offenses && raw.offenses.partner),
    },
    nuts: normalizeNuts(raw.nuts),
    lastSeen: normalizeTimestamps(raw.lastSeen),
    answers: normalizeEntities(raw.answers),
    checkinLog: normalizeEntities(raw.checkinLog),
    places: normalizeEntities(raw.places),
    lastRead: normalizeTimestamps(raw.lastRead),
    versions: normalizeVersions(raw.versions),
    day: { ...base.day, ...(raw.day || {}) },
    sync: { ...base.sync, ...(raw.sync || {}) },
  };
}

function counterTotal(key) {
  let total = 0;
  for (const part of Object.values(state.counters || {})) {
    total += Number(part && part[key]) || 0;
  }
  return total;
}

let state;
try {
  state = normalize(JSON.parse(localStorage.getItem(STORE) || 'null'));
} catch (error) {
  state = blankState();
}

const hasProfile = () => Boolean(state.me && state.partner && state.start);

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch (error) {
    toast('Не удалось сохранить данные');
    return;
  }
  if (!applyingRemote) {
    dirty = true;
    if (typeof scheduleSync === 'function') scheduleSync();
    if (typeof renderPending === 'function') renderPending();
  }
}

/* ---------------- photos (IndexedDB) ---------------- */

const photoCache = new Map();
let dbPromise = null;

function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open('dvoje', 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains('photos')) request.result.createObjectStore('photos');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(() => null);
  }
  return dbPromise;
}

async function withPhotoStore(mode, run) {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', mode);
    const request = run(tx.objectStore('photos'));
    request.onsuccess = () => resolve(request.result === undefined ? null : request.result);
    request.onerror = () => reject(request.error);
  });
}

const putPhoto = (id, dataUrl) => withPhotoStore('readwrite', (store) => store.put(dataUrl, id));
const getPhoto = async (id) => {
  if (photoCache.has(id)) return photoCache.get(id);
  try {
    const value = await withPhotoStore('readonly', (store) => store.get(id));
    if (value) photoCache.set(id, value);
    return value || null;
  } catch (error) {
    return null;
  }
};
const delPhoto = (id) => {
  photoCache.delete(id);
  return withPhotoStore('readwrite', (store) => store.delete(id)).catch(() => null);
};

async function hydratePhotos(root = document) {
  const images = $$('img[data-photo]', root).filter((img) => !img.dataset.loaded);
  for (const img of images) {
    const url = await getPhoto(img.dataset.photo);
    if (url) {
      img.src = url;
      img.dataset.loaded = '1';
    } else {
      img.remove();
    }
  }
  const encrypted = $$('img[data-enc-photo]', root).filter((img) => !img.dataset.loaded);
  for (const img of encrypted) {
    const url = await decryptPhotoUrl(img.dataset.encPhoto);
    if (url) {
      img.src = url;
      img.dataset.loaded = '1';
    }
  }
  const videos = $$('video[data-enc-video]', root).filter((node) => !node.dataset.loaded);
  for (const video of videos) {
    const url = await decryptMediaUrl(video.dataset.encVideo, video.dataset.mime || 'video/mp4');
    if (url) {
      video.src = url;
      video.dataset.loaded = '1';
    }
  }
  const localVideos = $$('video[data-local-video]', root).filter((node) => !node.dataset.loaded);
  for (const video of localVideos) {
    const url = await getPhoto(video.dataset.localVideo);
    if (url) {
      video.src = url;
      video.dataset.loaded = '1';
    }
  }
}

async function compressImage(file, maxSide = 1400, quality = 0.82) {
  let source;
  try {
    source = await createImageBitmap(file);
  } catch (error) {
    source = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = URL.createObjectURL(file);
    });
  }
  const width = source.width || source.naturalWidth;
  const height = source.height || source.naturalHeight;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source.close) source.close();
  return canvas.toDataURL('image/jpeg', quality);
}

const encryptedPhotoCache = new Map();

async function encryptBlob(blob) {
  const key = await syncKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await blob.arrayBuffer());
  return new Blob([iv, new Uint8Array(cipher)], { type: 'application/octet-stream' });
}

async function decryptBlob(blob, mime) {
  const key = await syncKey();
  const buffer = await blob.arrayBuffer();
  const iv = new Uint8Array(buffer.slice(0, 12));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, buffer.slice(12));
  return new Blob([plain], { type: mime || 'image/jpeg' });
}

async function makeThumbnail(dataUrl, maxSide = 480, quality = 0.72) {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

async function decryptMediaUrl(url, mime) {
  if (!url) return '';
  const key = url + '|' + (mime || '');
  if (encryptedPhotoCache.has(key)) return encryptedPhotoCache.get(key);
  const promise = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error('media ' + response.status);
      return response.blob();
    })
    .then((blob) => decryptBlob(blob, mime || 'image/jpeg'))
    .then((blob) => URL.createObjectURL(blob))
    .catch(() => '');
  encryptedPhotoCache.set(key, promise);
  return promise;
}

function decryptPhotoUrl(url) {
  return decryptMediaUrl(url, 'image/jpeg');
}

function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl).split(',');
  const meta = parts[0] || '';
  const mimeMatch = meta.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(parts[1] || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

let roomFolderPromise = null;
let syncKeyPromise = null;
let syncKeyCode = '';
let remindersKey = '';
let remindersInFlight = false;
const SYNC_SALT = 'dvoje-sync-v1';

function resetRoomFolder() {
  roomFolderPromise = null;
  syncKeyPromise = null;
  syncKeyCode = '';
  remindersKey = '';
}

function syncKey() {
  const code = state.sync.code || '';
  if (syncKeyPromise && syncKeyCode === code) return syncKeyPromise;
  syncKeyCode = code;
  const material = new TextEncoder().encode(code);
  syncKeyPromise = crypto.subtle
    .importKey('raw', material, 'PBKDF2', false, ['deriveKey'])
    .then((keyMaterial) => crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: new TextEncoder().encode(SYNC_SALT), iterations: 120000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    ))
    .catch((error) => {
      syncKeyPromise = null;
      throw error;
    });
  return syncKeyPromise;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function encryptPayload(payload) {
  const key = await syncKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  return { enc: 1, iv: bytesToBase64(iv), ct: bytesToBase64(new Uint8Array(cipher)) };
}

async function decryptPayload(raw) {
  if (!raw || raw.enc !== 1 || !raw.ct) return raw;
  const key = await syncKey();
  const iv = base64ToBytes(raw.iv);
  const data = base64ToBytes(raw.ct);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
  return JSON.parse(new TextDecoder().decode(plain));
}

function syncBase() {
  return String(state.sync.url || '').replace(/\/+$/, '');
}

function syncHeaders() {
  return {
    apikey: state.sync.key,
    Authorization: 'Bearer ' + state.sync.key,
  };
}

function roomFolder() {
  if (!roomFolderPromise) {
    const seed = state.sync.code || 'local';
    roomFolderPromise = crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(seed))
      .then((buffer) => Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16))
      .catch(() => 'local');
  }
  return roomFolderPromise;
}

async function uploadGalleryPhoto(item) {
  if (!state.sync.enabled) return '';
  const data = await getPhoto(item.id);
  if (!data) return '';
  const thumb = await makeThumbnail(data);
  const folder = await roomFolder();
  const path = folder + '/gallery-' + item.id + '.enc';
  const thumbPath = folder + '/gallery-' + item.id + '-thumb.enc';
  const headers = { ...syncHeaders(), 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' };
  const fullResponse = await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
    method: 'POST',
    headers,
    body: await encryptBlob(dataUrlToBlob(data)),
  });
  if (!fullResponse.ok) throw new Error('gallery upload ' + fullResponse.status);
  const thumbResponse = await fetch(syncBase() + '/storage/v1/object/memories/' + thumbPath, {
    method: 'POST',
    headers,
    body: await encryptBlob(dataUrlToBlob(thumb)),
  });
  if (!thumbResponse.ok) throw new Error('gallery thumb upload ' + thumbResponse.status);
  item.url = syncBase() + '/storage/v1/object/public/memories/' + path;
  item.thumb = syncBase() + '/storage/v1/object/public/memories/' + thumbPath;
  item.enc = true;
  item.local = false;
  return item.url;
}

async function uploadGalleryVideo(item) {
  if (!state.sync.enabled) return '';
  const data = await getPhoto(item.id);
  if (!data) return '';
  const folder = await roomFolder();
  const ext = (item.mime || '').includes('webm') ? 'webm' : 'mp4';
  const path = folder + '/gallery-' + item.id + '.' + ext + '.enc';
  const response = await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
    method: 'POST',
    headers: { ...syncHeaders(), 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' },
    body: await encryptBlob(dataUrlToBlob(data)),
  });
  if (!response.ok) throw new Error('video upload ' + response.status);
  item.url = syncBase() + '/storage/v1/object/public/memories/' + path;
  item.enc = true;
  item.local = false;
  return item.url;
}

async function uploadPhoto(memory) {
  if (!state.sync.enabled) return '';
  const data = await getPhoto(memory.id);
  if (!data) return '';
  const thumb = await makeThumbnail(data);
  const folder = await roomFolder();
  const path = folder + '/' + memory.id + '.enc';
  const thumbPath = folder + '/' + memory.id + '-thumb.enc';
  const fullBody = await encryptBlob(dataUrlToBlob(data));
  const thumbBody = await encryptBlob(dataUrlToBlob(thumb));
  const headers = { ...syncHeaders(), 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' };
  const response = await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
    method: 'POST',
    headers,
    body: fullBody,
  });
  if (!response.ok) throw new Error('photo upload ' + response.status);
  const thumbResponse = await fetch(syncBase() + '/storage/v1/object/memories/' + thumbPath, {
    method: 'POST',
    headers,
    body: thumbBody,
  });
  if (!thumbResponse.ok) throw new Error('thumb upload ' + thumbResponse.status);
  memory.photoEnc = true;
  memory.photoUrl = syncBase() + '/storage/v1/object/public/memories/' + path;
  memory.thumbUrl = syncBase() + '/storage/v1/object/public/memories/' + thumbPath;
  return memory.photoUrl;
}

async function removeRemoteMediaItem(item) {
  if (!item || !item.url || !state.sync.enabled) return;
  try {
    const marker = '/storage/v1/object/public/memories/';
    const path = String(item.url).split(marker)[1];
    if (!path) return;
    await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
      method: 'DELETE',
      headers: syncHeaders(),
    });
  } catch (error) {}
}

async function removeRemotePhoto(memory) {
  if (!memory || !memory.photoUrl || !state.sync.enabled) return;
  try {
    const folder = await roomFolder();
    const suffix = memory.photoEnc ? '.enc' : '.jpg';
    await fetch(syncBase() + '/storage/v1/object/memories/' + folder + '/' + memory.id + suffix, {
      method: 'DELETE',
      headers: syncHeaders(),
    });
    if (memory.photoEnc) {
      await fetch(syncBase() + '/storage/v1/object/memories/' + folder + '/' + memory.id + '-thumb.enc', {
        method: 'DELETE',
        headers: syncHeaders(),
      });
    }
  } catch (error) {}
}

async function uploadPendingPhotos() {
  if (!state.sync.enabled) return false;
  let changed = false;
  for (const memory of state.memories) {
    if (!memory || memory.deleted) continue;
    for (const item of memory.gallery || []) {
      if (!item || !item.local || item.url) continue;
      try {
        const url = item.kind === 'video' ? await uploadGalleryVideo(item) : await uploadGalleryPhoto(item);
        if (url) {
          item.updatedAt = Date.now();
          memory.updatedAt = Date.now();
          changed = true;
        }
      } catch (error) {}
    }
    if (!memory.photo || memory.photoUrl) continue;
    try {
      const url = await uploadPhoto(memory);
      if (url) {
        memory.photoUrl = url;
        memory.updatedAt = Date.now();
        changed = true;
      }
    } catch (error) {}
  }
  for (const place of state.places || []) {
    if (!place || place.deleted || !place.photo || place.photoUrl) continue;
    try {
      const url = await uploadPhoto(place);
      if (url) changed = true;
    } catch (error) {}
  }
  for (const message of state.messages || []) {
    if (!message || message.deleted) continue;
    if (message.type === 'video' && message.videoEnc === false && !message.videoUrl) {
      try {
        const data = await getPhoto(message.id);
        if (data) {
          await uploadChatVideo(message, data);
          changed = true;
        }
      } catch (error) {}
      continue;
    }
    if (message.type === 'voice' && message.audio && !message.audioUrl) {
      try {
        const data = await getPhoto(message.id);
        if (data) {
          await uploadChatVoice(message, data);
          changed = true;
        }
      } catch (error) {}
      continue;
    }
    if (message.type !== 'photo' || !message.photo || message.photoUrl) continue;
    try {
      const url = await uploadPhoto(message);
      if (url) {
        message.photoUrl = url;
        message.updatedAt = Date.now();
        await delPhoto(message.id);
        changed = true;
      }
    } catch (error) {}
  }
  if (changed) saveQuiet();
  return changed;
}

function galleryPhotoTag(item, className, full = false) {
  if (!item) return '';
  if (item.kind === 'video') {
    if (item.enc && item.url) return '<video class="' + className + '" controls playsinline preload="metadata" data-enc-video="' + esc(item.url) + '" data-mime="' + esc(item.mime || 'video/mp4') + '"></video>';
    if (item.url) return '<video class="' + className + '" controls playsinline preload="metadata" src="' + esc(item.url) + '"></video>';
    if (item.local) return '<video class="' + className + '" controls playsinline preload="metadata" data-local-video="' + esc(item.id) + '"></video>';
    return '';
  }
  if (item.enc && item.url) {
    return '<img class="' + className + '" data-enc-photo="' + esc(full ? item.url : (item.thumb || item.url)) + '" loading="lazy" alt="">';
  }
  if (item.url) return '<img class="' + className + '" src="' + esc(item.url) + '" loading="lazy" alt="">';
  if (item.local) return '<img class="' + className + '" data-photo="' + esc(item.id) + '" alt="">';
  return '';
}

function coverTag(memory, className, full = false) {
  if (!memory) return '';
  if (memory.photoUrl || memory.photo) return photoTag(memory, className, full);
  const first = (memory.gallery || []).find((item) => item && item.kind === 'photo' && (item.url || item.local));
  return first ? galleryPhotoTag(first, className, full) : '';
}

function photoTag(memory, className, full = false) {
  if (!memory) return '';
  if (memory.photoEnc && memory.photoUrl) {
    const url = full ? memory.photoUrl : (memory.thumbUrl || memory.photoUrl);
    return '<img class="' + className + '" data-enc-photo="' + esc(url) + '" loading="lazy" alt="">';
  }
  if (memory.photoUrl) return '<img class="' + className + '" src="' + esc(memory.photoUrl) + '" loading="lazy" alt="">';
  if (memory.photo) return '<img class="' + className + '" data-photo="' + esc(memory.id) + '" alt="">';
  return '';
}

function attachAudioRecovery(audio) {
  if (!audio || audio.dataset.recovery) return;
  audio.dataset.recovery = '1';
  audio.addEventListener('error', async () => {
    if (audio.dataset.recovered) return;
    audio.dataset.recovered = '1';
    try {
      if (!audio.src) return;
      const response = await fetch(audio.src, { cache: 'no-store' });
      if (!response.ok) return;
      const wav = await blobToWav(await response.blob());
      audio.src = URL.createObjectURL(wav);
    } catch (error) {}
  });
}

async function hydrateAudio(root = document) {
  const audios = $$('audio[data-audio]', root).filter((node) => !node.dataset.loaded);
  for (const audio of audios) {
    const url = await getPhoto(audio.dataset.audio);
    if (url) {
      audio.src = url.startsWith('data:') ? URL.createObjectURL(dataUrlToBlob(url)) : url;
      audio.dataset.loaded = '1';
    }
    attachAudioRecovery(audio);
  }
}

function reactionSummary(memory) {
  const counts = new Map();
  for (const emoji of Object.values(memory.reactions || {})) {
    if (!emoji) continue;
    counts.set(emoji, (counts.get(emoji) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map((entry) => (entry[1] > 1 ? entry[0] + ' ' + entry[1] : entry[0]))
    .join('  ');
}

function mergeMemories(localList, remoteList) {
  const map = new Map();
  const all = [...(localList || []), ...(remoteList || [])];
  for (const item of all) {
    if (!item || !item.id) continue;
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, item);
      continue;
    }
    const newer = (Number(item.updatedAt) || 0) > (Number(prev.updatedAt) || 0) ? item : prev;
    const older = newer === item ? prev : item;
    const merged = {
      ...newer,
      reactions: { ...(older.reactions || {}), ...(newer.reactions || {}) },
      photoUrl: newer.photoUrl || older.photoUrl || '',
      photoEnc: Boolean(newer.photoEnc || older.photoEnc),
      thumbUrl: newer.thumbUrl || older.thumbUrl || '',
      photoCaption: newer.photoCaption || older.photoCaption || '',
      gallery: mergeEntities(older.gallery, newer.gallery),
    };
    merged.photo = Boolean(merged.photo || merged.photoUrl);
    map.set(item.id, merged);
  }
  return Array.from(map.values());
}

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function pushEnabled() {
  return localStorage.getItem(PUSH_FLAG) === '1';
}

async function registerPushSubscription(subscription) {
  await rpcCall('couple_register_push', {
    p_code: state.sync.code,
    p_device: state.deviceId,
    p_subscription: subscription,
  });
}

async function enablePush() {
  if (!state.sync.enabled) {
    toast('Сначала подключи синхронизацию');
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  if (isIOS && !standalone) {
    toast('На iPhone добавь приложение на экран «Домой» и открой с иконки');
    return;
  }
  if (!pushSupported()) {
    toast('На iPhone добавь приложение на экран «Домой» и открой с иконки');
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      toast('Разрешение на уведомления не выдано');
      return;
    }
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }
    await registerPushSubscription(subscription.toJSON());
    localStorage.setItem(PUSH_FLAG, '1');
    renderUs();
    playSound('success');
    toast('Уведомления включены');
  } catch (error) {
    toast('Не получилось включить уведомления');
  }
}

async function disablePush() {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) await subscription.unsubscribe();
  } catch (error) {}
  if (state.sync.enabled) {
    try {
      await rpcCall('couple_unregister_push', { p_code: state.sync.code, p_device: state.deviceId });
    } catch (error) {}
  }
  localStorage.removeItem(PUSH_FLAG);
  renderUs();
  toast('Уведомления выключены');
}

async function syncPushRegistration() {
  if (!pushEnabled() || !state.sync.enabled || !pushSupported()) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) await registerPushSubscription(subscription.toJSON());
  } catch (error) {}
}

async function sendPing(kind, button) {
  if (!state.sync.enabled) {
    toast('Сначала подключи синхронизацию');
    return;
  }
  try {
    const response = await fetch(syncBase() + '/functions/v1/couple-push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: state.sync.key,
        Authorization: 'Bearer ' + state.sync.key,
      },
      body: JSON.stringify({ code: state.sync.code, from: state.deviceId, name: myName(), kind }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error('push failed');
    if (button) burstHearts(button, kind === 'fart' ? '💨' : '💌', 6);
    playSound(kind === 'fart' ? 'fart' : 'sparkle');
    toast(
      data.total
        ? (kind === 'fart' ? 'Пук отправлен 💨' : 'Скучаю отправлено 💌')
        : 'У второй половинки уведомления не включены'
    );
  } catch (error) {
    toast('Не получилось отправить');
  }
}

async function sendMiss(button) {
  await sendPing('miss', button);
}

async function sendFart(button) {
  if (navigator.vibrate) navigator.vibrate(20);
  await sendPing('fart', button);
}

async function registerReminders() {
  if (!state.sync.enabled || !pushEnabled() || remindersInFlight) return;
  const list = [];
  const anniversary = anniversaryNext();
  if (anniversary) list.push({ title: 'Годовщина', date: iso(anniversary.date) });
  for (const item of upcomingDates()) list.push({ title: item.title, date: iso(item.date) });
  for (const memory of state.memories || []) {
    if (!memory || memory.deleted || !memory.openAt) continue;
    if (memory.openAt > iso()) list.push({ title: 'Капсула: ' + memory.title, date: memory.openAt });
  }
  for (const plan of state.plans || []) {
    if (!plan || plan.deleted || plan.done || !plan.date) continue;
    if (plan.date >= iso()) list.push({ title: 'План: ' + plan.text, date: plan.date });
  }
  const trimmed = list.slice(0, 50);
  const key = state.sync.code + '|' + trimmed.map((item) => item.title + '@' + item.date).join('|');
  if (key === remindersKey) return;
  remindersInFlight = true;
  try {
    await rpcCall('couple_set_reminders', {
      p_code: state.sync.code,
      p_device: state.deviceId,
      p_reminders: trimmed,
    });
    remindersKey = key;
  } catch (error) {
  } finally {
    remindersInFlight = false;
  }
}

/* ---------------- theme ---------------- */

const themeMedia = matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  const dark = state.theme === 'dark' || (state.theme === 'auto' && themeMedia.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.accent = state.accent || 'rose';
  document.documentElement.dataset.style = state.kawaii ? 'kawaii' : 'default';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? '#120D11' : '#FBF6F2';
}

themeMedia.addEventListener('change', applyTheme);

/* ---------------- dates math ---------------- */

function anniversaryNext() {
  if (!state.start) return null;
  const start = parseISO(state.start);
  const today = startOfDay(new Date());
  let year = today.getFullYear();
  let date = new Date(year, start.getMonth(), start.getDate());
  if (date < today) {
    year += 1;
    date = new Date(year, start.getMonth(), start.getDate());
  }
  return {
    kind: 'anniversary',
    emoji: '💞',
    title: 'Годовщина',
    date,
    days: daysBetween(today, date),
    years: year - start.getFullYear(),
  };
}

function nextOccurrence(item) {
  if (!item.date) return null;
  const base = parseISO(item.date);
  const today = startOfDay(new Date());
  if (!item.yearly) {
    if (base < today) return null;
    return { date: base, days: daysBetween(today, base) };
  }
  let date = new Date(today.getFullYear(), base.getMonth(), base.getDate());
  if (date < today) date = new Date(today.getFullYear() + 1, base.getMonth(), base.getDate());
  return { date, days: daysBetween(today, date) };
}

function upcomingDates() {
  return state.dates
    .filter((item) => !item.deleted)
    .map((item) => {
      const occurrence = nextOccurrence(item);
      return occurrence ? { ...item, ...occurrence } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.days - b.days);
}

function nextEvent() {
  const events = [];
  const anniversary = anniversaryNext();
  if (anniversary) events.push(anniversary);
  events.push(...upcomingDates());
  events.sort((a, b) => a.days - b.days);
  return events[0] || null;
}

function daysChip(days) {
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return 'через ' + plural(days, ['день', 'дня', 'дней']);
}

function breakdownText() {
  if (!state.start) return '';
  const start = parseISO(state.start);
  const today = startOfDay(new Date());
  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const parts = [];
  if (years > 0) parts.push(plural(years, ['год', 'года', 'лет']));
  if (months > 0) parts.push(plural(months, ['месяц', 'месяца', 'месяцев']));
  if (days > 0 || parts.length === 0) parts.push(plural(days, ['день', 'дня', 'дней']));
  return parts.join(' и ');
}

function daysTogether() {
  if (!state.start) return 0;
  return Math.max(0, daysBetween(parseISO(state.start), new Date()) + 1);
}

/* ---------------- greeting & compliment ---------------- */

function myName() {
  return state.role === 'partner' ? state.partner : state.me;
}

function otherName() {
  return state.role === 'partner' ? state.me : state.partner;
}

function greeting() {
  const hour = new Date().getHours();
  let text = 'Добрый вечер';
  if (hour >= 5 && hour < 12) text = 'Доброе утро';
  else if (hour >= 12 && hour < 18) text = 'Добрый день';
  else if (hour >= 0 && hour < 5) text = 'Доброй ночи';
  return text + ', ' + myName();
}

function currentCompliment() {
  const today = iso();
  if (state.day.date !== today) {
    state.day = { date: today, compliment: Math.floor(Math.random() * COMPLIMENTS.length) };
    save();
  }
  return COMPLIMENTS[state.day.compliment % COMPLIMENTS.length];
}

function nextCompliment() {
  let index = state.day.compliment;
  while (index === state.day.compliment) index = Math.floor(Math.random() * COMPLIMENTS.length);
  state.day.compliment = index;
  save();
  $('#compliment-text').textContent = currentCompliment();
}

/* ---------------- app lock ---------------- */

let lockConfig = null;
let unlocked = false;
try {
  lockConfig = JSON.parse(localStorage.getItem(LOCK_KEY) || 'null');
} catch (error) {
  lockConfig = null;
}
if (!lockConfig || !lockConfig.salt || !lockConfig.hash) lockConfig = null;

async function hashCode(code, salt) {
  const data = new TextEncoder().encode(salt + ':' + code);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function showLock() {
  const screen = $('#lock');
  if (!screen) return;
  screen.hidden = false;
  $('#main').hidden = true;
  $('#welcome').hidden = true;
  $('#lock-error').textContent = '';
  const input = $('#lock-input');
  input.value = '';
  setTimeout(() => input.focus(), 120);
}

function lockRemembered() {
  if (!lockConfig) return false;
  const until = Number(localStorage.getItem(LOCK_REMEMBER_KEY)) || 0;
  return until > Date.now();
}

async function tryUnlock() {
  if (!lockConfig) return;
  const code = $('#lock-input').value.trim();
  const hash = await hashCode(code, lockConfig.salt);
  if (hash === lockConfig.hash) {
    unlocked = true;
    playSound('unlock');
    localStorage.setItem(LOCK_REMEMBER_KEY, String(Date.now() + LOCK_REMEMBER_MS));
    $('#lock').hidden = true;
    $('#lock-error').textContent = '';
    boot();
    return;
  }
  $('#lock-error').textContent = 'Неверный код';
  playSound('error');
  const card = $('.lock-card');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
}

function openLockSheet() {
  const enabled = Boolean(lockConfig);
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', enabled ? 'Код-пароль включён' : 'Код на вход', '</h2>',
    '<p class="sheet-sub">',
    enabled ? 'Ввод нужен, только если телефон давно не открывал приложение. Обычно код спрашивают раз в год.' : 'Поставьте код из 4–8 цифр. Он хранится только на этом телефоне.',
    '</p>',
    '<form class="form" novalidate>',
    '<label class="field"><span>', enabled ? 'Текущий код' : 'Новый код', '</span>',
    '<input name="code" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••"></label>',
    enabled ? '<p class="micro">Если код забыт, восстановить его нельзя — только стереть данные приложения.</p>' : '',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="submit">', enabled ? 'Отключить код' : 'Включить код', '</button>',
    '<button class="btn btn-ghost" type="button" data-cancel>Отмена</button>',
    '</div></form>'
  );
  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);
  wrap.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = String(new FormData(event.target).get('code') || '').trim();
    if (!/^\d{4,8}$/.test(code)) {
      toast('Код — от 4 до 8 цифр');
      return;
    }
    if (enabled) {
      const hash = await hashCode(code, lockConfig.salt);
      if (hash !== lockConfig.hash) {
        toast('Неверный код');
        return;
      }
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(LOCK_REMEMBER_KEY);
      lockConfig = null;
      unlocked = true;
      closeSheet();
      renderUs();
      toast('Код отключён');
      return;
    }
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((b) => b.toString(16).padStart(2, '0')).join('');
    lockConfig = { salt, hash: await hashCode(code, salt) };
    localStorage.setItem(LOCK_KEY, JSON.stringify(lockConfig));
    localStorage.removeItem(LOCK_REMEMBER_KEY);
    unlocked = true;
    closeSheet();
    renderUs();
    toast('Код включён');
  });
  showSheet(wrap);
}

/* ---------------- toast ---------------- */

let toastTimer = null;

function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2200);
}

/* ---------------- rendering ---------------- */

let heroAnimated = false;

function animateNumber(node, value) {
  if (heroAnimated || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    node.textContent = numberFmt.format(value);
    return;
  }
  heroAnimated = true;
  const started = performance.now();
  const duration = 900;
  const frame = (now) => {
    const progress = Math.min(1, (now - started) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = numberFmt.format(Math.round(value * eased));
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function initials(name) {
  return (name || '?').trim().charAt(0).toUpperCase() || '?';
}

function formatMemoryDate(value) {
  if (!value) return '';
  const date = parseISO(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() ? dateShort.format(date) : formatFull(date);
}

function renderChrome() {
  $('#av-me').textContent = initials(myName());
  $('#av-partner').textContent = initials(otherName());
  document.title = state.me && state.partner ? state.me + ' и ' + state.partner + ' — Двое' : 'Двое — наше приложение';
  const pick = $('#pickme');
  if (pick) {
    pick.classList.toggle('is-on', Boolean(state.kawaii));
    pick.setAttribute('aria-pressed', String(Boolean(state.kawaii)));
    const label = pick.querySelector('span');
    if (label) label.textContent = state.kawaii ? 'Pick me 💖' : 'Pick me';
  }
}

function formatDuration(ms) {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours) return hours + ' ч' + (rest ? ' ' + rest + ' мин' : '');
  return rest + ' мин';
}

function activePoop(entry) {
  if (!entry || !entry.startedAt) return null;
  const left = entry.startedAt + 86400000 - Date.now();
  return left > 0 ? { count: Number(entry.count) || 0, startedAt: entry.startedAt, left } : null;
}

function latestPartnerPoop() {
  let best = null;
  for (const device of Object.keys(state.poops || {})) {
    if (device === state.deviceId) continue;
    const entry = state.poops[device];
    if (!entry) continue;
    if (!best || (Number(entry.startedAt) || 0) > (Number(best.startedAt) || 0)) best = entry;
  }
  return best;
}

function renderPoop() {
  const countNode = $('#poop-count');
  if (!countNode) return;
  const mineRaw = (state.poops || {})[state.deviceId];
  const mine = activePoop(mineRaw);
  const mineCount = mine ? mine.count : 0;
  const partnerRaw = latestPartnerPoop();
  const partner = activePoop(partnerRaw);
  const partnerCount = partner ? partner.count : 0;

  countNode.textContent = numberFmt.format(mineCount);
  const sub = $('#poop-sub');
  if (sub) sub.textContent = pluralWord(mineCount, ['раз', 'раза', 'раз']);
  const hint = $('#poop-hint');
  if (hint) {
    hint.textContent = mine
      ? 'обнулится через ' + formatDuration(mine.left)
      : mineRaw ? 'за последние 24 часа' : 'ещё не было';
  }

  const partnerName = $('#poop-partner-name');
  if (partnerName) partnerName.textContent = otherName() || 'Вторая половинка';
  const partnerCountNode = $('#poop-partner-count');
  if (partnerCountNode) partnerCountNode.textContent = numberFmt.format(partnerCount);
  const partnerSub = $('#poop-partner-sub');
  if (partnerSub) partnerSub.textContent = pluralWord(partnerCount, ['раз', 'раза', 'раз']);
  const partnerHint = $('#poop-partner-hint');
  if (partnerHint) {
    partnerHint.textContent = partner
      ? 'обнулится через ' + formatDuration(partner.left)
      : partnerRaw ? 'за последние 24 часа' : 'пока нет данных';
  }
}

function poopBurst(button) {
  const rect = button.getBoundingClientRect();
  for (let i = 0; i < 5; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'poop-particle';
    particle.textContent = '💩';
    particle.style.left = rect.left + rect.width / 2 + 'px';
    particle.style.top = rect.top + rect.height / 2 + 'px';
    particle.style.setProperty('--dx', Math.round(Math.random() * 80 - 40) + 'px');
    particle.style.animationDelay = i * 50 + 'ms';
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 1300);
  }
}

function addPoop(button) {
  const now = Date.now();
  state.poops = state.poops || {};
  let poop = state.poops[state.deviceId];
  if (!poop || !poop.startedAt || now - poop.startedAt >= 86400000) poop = { count: 0, startedAt: now };
  poop.count += 1;
  state.poops[state.deviceId] = poop;
  save();
  renderPoop();
  playSound('poop');
  if (navigator.vibrate) navigator.vibrate(15);
  poopBurst(button);
}

function toggleKawaii() {
  state.kawaii = !state.kawaii;
  saveQuiet();
  applyTheme();
  renderChrome();
  if (state.kawaii) {
    themeFlash();
    const button = $('#pickme');
    if (button) burstHearts(button, '💖', 9);
    playSound('sparkle');
  } else {
    playSound('tick');
  }
  toast(state.kawaii ? 'Pick me! 💖' : 'Обычный стиль');
}

function isLocked(memory) {
  return Boolean(memory && memory.openAt && memory.openAt > iso());
}

function thisDayMemories() {
  const today = startOfDay(new Date());
  return state.memories
    .filter((memory) => !memory.deleted && !isLocked(memory) && memory.date)
    .filter((memory) => {
      const date = parseISO(memory.date);
      return date.getMonth() === today.getMonth() && date.getDate() === today.getDate() && date.getFullYear() < today.getFullYear();
    })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function renderFlashback() {
  const holder = $('#flashback');
  if (!holder) return;
  const memories = thisDayMemories();
  if (!memories.length) {
    holder.innerHTML = '';
    return;
  }
  const memory = memories[0];
  const flashCover = coverTag(memory, '');
  const thumb = flashCover
    ? '<span class="flashback-thumb">' + flashCover + '</span>'
    : '<span class="flashback-thumb" aria-hidden="true">' + (memory.mood || '✨') + '</span>';
  holder.innerHTML = j(
    '<button class="flashback-card" type="button" data-thisday="1">',
    thumb,
    '<span class="flashback-body">',
    '<span class="flashback-label">Этот день</span>',
    '<span class="flashback-title">', esc(memory.title), '</span>',
    '<span class="flashback-date">', formatMemoryDate(memory.date), memories.length > 1 ? ' · ещё ' + (memories.length - 1) : '', '</span>',
    '</span>',
    '</button>'
  );
}

function openThisDaySheet(memories) {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Этот день</h2>',
    '<p class="sheet-sub">Ваши воспоминания в эту дату.</p>',
    '<div class="mini-list">',
    memories.map((memory) =>
      j(
        '<button class="mini" type="button" data-open-memory="', esc(memory.id), '">',
        coverTag(memory, '')
          ? '<span class="mini-thumb">' + coverTag(memory, '') + '</span>'
          : '<span class="mini-thumb" aria-hidden="true">' + (memory.mood || '✨') + '</span>',
        '<span class="mini-body">',
        '<span class="mini-title">', esc(memory.title), '</span>',
        '<span class="mini-date">', formatMemoryDate(memory.date), '</span>',
        '</span>',
        '<span class="mini-arrow" aria-hidden="true">›</span>',
        '</button>'
      )
    ),
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  hydratePhotos(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelectorAll('[data-open-memory]').forEach((button) => {
    button.addEventListener('click', () => {
      const memory = state.memories.find((item) => item.id === button.dataset.openMemory);
      if (memory) openMemoryDetail(memory);
    });
  });
  showSheet(wrap);
}

function checkinMood(device) {
  const entry = (state.checkins || {})[device];
  return entry && entry.date === iso() ? entry.mood : '';
}

function renderCheckin() {
  const holder = $('#checkin-moods');
  if (!holder) return;
  const mine = checkinMood(state.deviceId);
  let partnerMood = '';
  for (const device of Object.keys(state.checkins || {})) {
    if (device === state.deviceId) continue;
    const mood = checkinMood(device);
    if (mood) partnerMood = mood;
  }
  const partnerNode = $('#checkin-partner');
  if (partnerNode) partnerNode.textContent = partnerMood ? otherName() + ' ' + partnerMood : '';
  holder.innerHTML = CHECKIN_MOODS.map((mood) =>
    j(
      '<button class="mood ', mood === mine ? 'is-active' : '', '" type="button" data-checkin="', esc(mood),
      '" aria-pressed="', String(mood === mine), '">', esc(mood), '</button>'
    )
  ).join('');
  const hintNode = $('#checkin-hint');
  if (hintNode) {
    hintNode.textContent = mine
      ? 'Твоё настроение сегодня: ' + mine
      : 'Отметь настроение — вторая половинка увидит.';
  }
}

function sumCountValues(map) {
  return Object.values(map || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

function currentMonthKey() {
  return iso().slice(0, 7);
}

function monthLabel(value) {
  const [year, month] = String(value || '').split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
}

function currentNutsEntry() {
  const key = currentMonthKey();
  return (state.nuts || []).find((entry) => entry && entry.id === key) || null;
}

function renderExtraStats() {
  const quarrel = $('#quarrel-count');
  if (!quarrel) return;
  quarrel.textContent = numberFmt.format(sumCountValues(state.quarrels));
  $('#offense-partner-name').textContent = state.partner || 'Партнёр';
  $('#offense-me-name').textContent = state.me || 'Ты';
  $('#offense-partner-count').textContent = numberFmt.format(sumCountValues(state.offenses && state.offenses.partner));
  $('#offense-me-count').textContent = numberFmt.format(sumCountValues(state.offenses && state.offenses.me));
  const nuts = currentNutsEntry();
  $('#nuts-month').textContent = monthLabel(currentMonthKey());
  $('#nuts-count').textContent = numberFmt.format(nuts ? nuts.count : 0);
}

function decrementDeviceCount(map, ownKey) {
  const keys = Object.keys(map || {})
    .filter((key) => (Number(map[key]) || 0) > 0)
    .sort((a, b) => (a === ownKey ? -1 : b === ownKey ? 1 : 0));
  if (!keys.length) return '';
  map[keys[0]] = Math.max(0, (Number(map[keys[0]]) || 0) - 1);
  return keys[0];
}

function adjustQuarrel(delta) {
  if (!state.quarrels) state.quarrels = {};
  let changedKey = state.deviceId;
  if (delta < 0) {
    const key = decrementDeviceCount(state.quarrels, state.deviceId);
    if (!key) return;
    changedKey = key;
  } else {
    state.quarrels[state.deviceId] = (Number(state.quarrels[state.deviceId]) || 0) + 1;
  }
  if (!state.counterRevisions) state.counterRevisions = { quarrels: {}, offenses: { me: {}, partner: {} } };
  if (!state.counterRevisions.quarrels) state.counterRevisions.quarrels = {};
  state.counterRevisions.quarrels[changedKey] = Date.now();
  save();
  renderExtraStats();
  playSound('pop');
}

function adjustOffense(person, delta) {
  if (person !== 'me' && person !== 'partner') return;
  if (!state.offenses) state.offenses = { me: {}, partner: {} };
  if (!state.offenses[person]) state.offenses[person] = {};
  let changedKey = state.deviceId;
  if (delta < 0) {
    const key = decrementDeviceCount(state.offenses[person], state.deviceId);
    if (!key) return;
    changedKey = key;
  } else {
    state.offenses[person][state.deviceId] = (Number(state.offenses[person][state.deviceId]) || 0) + 1;
  }
  if (!state.counterRevisions) state.counterRevisions = { quarrels: {}, offenses: { me: {}, partner: {} } };
  if (!state.counterRevisions.offenses) state.counterRevisions.offenses = { me: {}, partner: {} };
  if (!state.counterRevisions.offenses[person]) state.counterRevisions.offenses[person] = {};
  state.counterRevisions.offenses[person][changedKey] = Date.now();
  save();
  renderExtraStats();
  playSound('pop');
}

function adjustNut(delta) {
  const key = currentMonthKey();
  let entry = (state.nuts || []).find((item) => item && item.id === key);
  if (!entry) {
    entry = { id: key, count: 0, updatedAt: Date.now() };
    state.nuts.push(entry);
  }
  const next = Math.max(0, (Number(entry.count) || 0) + delta);
  if (next === (Number(entry.count) || 0)) return;
  entry.count = next;
  entry.updatedAt = Date.now();
  save();
  renderExtraStats();
  playSound('pop');
}

function openNutsStats() {
  const entries = (state.nuts || []).slice().sort((a, b) => String(b.id).localeCompare(String(a.id)));
  const total = entries.reduce((sum, entry) => sum + (Number(entry.count) || 0), 0);
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>🥜 Статистика орешков</h2>',
    '<p class="sheet-sub">Каждый месяц начинается с нуля, а прошлые месяцы остаются здесь.</p>',
    '<div class="nuts-stats-total"><span>Всего орешков: <b>', numberFmt.format(total), '</b></span></div>',
    '<div class="nuts-stats-list">',
    entries.length
      ? entries.map((entry) => j(
          '<div class="nuts-stat-row"><b>', esc(monthLabel(entry.id)), '</b><span></span><span>🥜 ', numberFmt.format(Number(entry.count) || 0), '</span></div>'
        )).join('')
      : '<p class="jar-empty">Пока нет орешков. Начните в этом месяце.</p>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
}

function ensureCheckinLog() {
  if (!Array.isArray(state.checkinLog)) state.checkinLog = [];
  let changed = false;
  for (const device of Object.keys(state.checkins || {})) {
    const entry = state.checkins[device];
    if (!entry || !entry.date || !entry.mood) continue;
    const id = entry.date + ':' + device;
    if (!state.checkinLog.some((item) => item.id === id)) {
      state.checkinLog.push({
        id,
        date: entry.date,
        device,
        mood: entry.mood,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      changed = true;
    }
  }
  if (changed) saveQuiet();
}

function moodScore(mood) {
  return { '🥰': 5, '😊': 4, '😐': 3, '😴': 2, '🥲': 2 }[mood] || 0;
}

function placeKindLabel(kind) {
  return kind === 'wish' ? 'Хочу побывать' : 'Были';
}

function memoryTitleById(id) {
  const memory = (state.memories || []).find((item) => item && item.id === id);
  return memory ? memory.title : '';
}

function openPlacesMap() {
  if (!window.L) {
    toast('Карта не загрузилась');
    return;
  }
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Карта мест</h2>',
    '<p class="sheet-sub">Где были и куда хотите — с фото и воспоминаниями.</p>',
    '<div class="places-search"><input id="place-search" placeholder="Найти город или место" autocomplete="off"><button type="button" id="place-search-btn">Найти</button><button type="button" id="places-near">Рядом</button></div>',
    '<div class="places-search-results" id="place-search-results"></div>',
    '<div class="places-map" id="places-map"></div>',
    '<p class="places-note" id="places-pick-note">Нажмите на карту, чтобы выбрать точку, или найдите место.</p>',
    '<div class="places-form">',
    '<input class="wide" id="place-title" maxlength="80" placeholder="Название места">',
    '<select id="place-kind"><option value="been">Были</option><option value="wish">Хочу побывать</option></select>',
    '<select id="place-memory"><option value="">Без воспоминания</option>', (state.memories || []).filter((m) => !m.deleted).map((m) => '<option value="' + esc(m.id) + '">' + esc(m.title) + '</option>').join(''), '</select>',
    '<input id="place-note" class="wide" maxlength="160" placeholder="Заметка (необязательно)">',
    '<input id="place-photo-input" type="file" accept="image/*" hidden>',
    '<div class="wide place-photo-line"><button class="photo-pick small" type="button" id="place-photo-btn">📷 Добавить фото места</button><div id="place-photo-preview"></div></div>',
    '<button class="btn btn-primary wide" id="place-add" type="button">Добавить место</button>',
    '</div>',
    '<div class="places-list" id="places-list"></div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  const mapSheet = wrap.closest('.sheet');
  if (mapSheet) mapSheet.classList.add('map-sheet');
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  const map = L.map('places-map', { zoomControl: true }).setView([50.4501, 30.5234], 10);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap',
  }).addTo(map);
  const cluster = typeof L.markerClusterGroup === 'function'
    ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45 })
    : null;
  if (cluster) map.addLayer(cluster);
  let tempMarker = null;
  let picked = null;
  let editingId = '';
  let nearLocation = null;
  let placePhotoData = null;
  let placeKeepPhoto = false;
  const pins = [];

  function showPhotoPreview() {
    const holder = wrap.querySelector('#place-photo-preview');
    if (placePhotoData) {
      holder.innerHTML = '<img src="' + placePhotoData + '" alt="Фото места">';
      return;
    }
    const place = editingId ? (state.places || []).find((item) => item.id === editingId) : null;
    holder.innerHTML = place && (place.photo || place.photoUrl) ? photoTag(place, '', false) : '';
    hydratePhotos(holder);
  }

  function drawPlaces() {
    if (tempMarker) {
      map.removeLayer(tempMarker);
      tempMarker = null;
    }
    for (const pin of pins) {
      if (cluster) cluster.removeLayer(pin);
      else map.removeLayer(pin);
    }
    pins.length = 0;
    for (const place of state.places || []) {
      if (!place || place.deleted) continue;
      const color = place.kind === 'wish' ? '#7c4de0' : '#d9435f';
      const pin = L.circleMarker([Number(place.lat), Number(place.lng)], {
        radius: 9,
        color: '#fff',
        weight: 3,
        fillColor: color,
        fillOpacity: 1,
      });
      const memory = memoryTitleById(place.memoryId);
      const memoryObj = (state.memories || []).find((item) => item.id === place.memoryId);
      const photo = (place.photo || place.photoUrl) ? photoTag(place, 'place-popup-photo', false) : (memoryObj ? coverTag(memoryObj, 'place-popup-photo') : '');
      const route = 'https://maps.apple.com/?daddr=' + encodeURIComponent(place.lat + ',' + place.lng);
      pin.bindPopup(
        photo + '<b>' + esc(place.title) + '</b><br>' + esc(placeKindLabel(place.kind)) +
        (memory ? '<br>🎞 ' + esc(memory) : '') +
        (place.note ? '<br>' + esc(place.note) : '') +
        '<br><a href="' + route + '" target="_blank" rel="noopener">Маршрут</a>'
      );
      pin.on('popupopen', () => hydratePhotos(map.getContainer()));
      if (cluster) cluster.addLayer(pin);
      else pin.addTo(map);
      pins.push(pin);
    }
  }

  function resetForm() {
    editingId = '';
    picked = null;
    placePhotoData = null;
    placeKeepPhoto = false;
    wrap.querySelector('#place-title').value = '';
    wrap.querySelector('#place-kind').value = 'been';
    wrap.querySelector('#place-memory').value = '';
    wrap.querySelector('#place-note').value = '';
    wrap.querySelector('#place-add').textContent = 'Добавить место';
    wrap.querySelector('#places-pick-note').textContent = 'Нажмите на карту, чтобы выбрать точку, или найдите место.';
    showPhotoPreview();
  }

  function startEdit(place) {
    editingId = place.id;
    picked = { lat: Number(place.lat), lng: Number(place.lng) };
    placePhotoData = null;
    placeKeepPhoto = Boolean(place.photo || place.photoUrl);
    wrap.querySelector('#place-title').value = place.title || '';
    wrap.querySelector('#place-kind').value = place.kind === 'wish' ? 'wish' : 'been';
    wrap.querySelector('#place-memory').value = place.memoryId || '';
    wrap.querySelector('#place-note').value = place.note || '';
    wrap.querySelector('#place-add').textContent = 'Сохранить место';
    wrap.querySelector('#places-pick-note').textContent = 'Редактирование: ' + place.title;
    map.setView([picked.lat, picked.lng], Math.max(map.getZoom(), 12));
    showPhotoPreview();
  }

  function setPicked(lat, lng) {
    picked = { lat, lng };
    if (tempMarker) map.removeLayer(tempMarker);
    tempMarker = L.circleMarker([lat, lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#d9435f', fillOpacity: 1 }).addTo(map);
  }

  function renderPlacesList() {
    const list = wrap.querySelector('#places-list');
    const places = (state.places || []).filter((place) => place && !place.deleted).map((place) => {
      let distance = null;
      if (nearLocation) {
        const dLat = (Number(place.lat) - nearLocation.lat) * Math.PI / 180;
        const dLng = (Number(place.lng) - nearLocation.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(nearLocation.lat * Math.PI / 180) * Math.cos(Number(place.lat) * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
        distance = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      }
      return { place, distance };
    }).sort((a, b) => nearLocation ? a.distance - b.distance : (Number(b.place.updatedAt) || 0) - (Number(a.place.updatedAt) || 0));
    list.innerHTML = places.length
      ? places.map(({ place, distance }) => j(
          '<div class="place-row"><button class="place-main" type="button" data-place-edit="', esc(place.id), '"><span><b>', esc(place.title), '</b><small>', esc(placeKindLabel(place.kind)), memoryTitleById(place.memoryId) ? ' · 🎞 ' + esc(memoryTitleById(place.memoryId)) : '', distance !== null ? ' · ' + (distance < 1 ? Math.round(distance * 1000) + ' м' : distance.toFixed(1) + ' км') : '', '</small></span></button>',
          '<button type="button" data-place-delete="', esc(place.id), '" aria-label="Удалить">×</button></div>'
        )).join('')
      : '<p class="jar-empty">Пока нет мест. Нажмите на карту и добавьте первое.</p>';
    list.querySelectorAll('[data-place-edit]').forEach((button) => {
      button.addEventListener('click', () => {
        const place = state.places.find((item) => item.id === button.dataset.placeEdit);
        if (place) startEdit(place);
      });
    });
    list.querySelectorAll('[data-place-delete]').forEach((button) => {
      button.addEventListener('click', () => {
        const place = state.places.find((item) => item.id === button.dataset.placeDelete);
        if (!place) return;
        place.deleted = true;
        place.updatedAt = Date.now();
        removeRemotePhoto(place).catch(() => {});
        save();
        drawPlaces();
        renderPlacesList();
      });
    });
  }

  map.on('click', (event) => {
    setPicked(event.latlng.lat, event.latlng.lng);
    wrap.querySelector('#places-pick-note').textContent = 'Точка выбрана: ' + picked.lat.toFixed(4) + ', ' + picked.lng.toFixed(4);
  });

  wrap.querySelector('#place-photo-btn').addEventListener('click', () => wrap.querySelector('#place-photo-input').click());
  wrap.querySelector('#place-photo-input').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      placePhotoData = await compressImage(file, 1400, 0.82);
      showPhotoPreview();
    } catch (error) {}
  });

  const search = async () => {
    const query = wrap.querySelector('#place-search').value.trim();
    const results = wrap.querySelector('#place-search-results');
    if (!query) return;
    results.innerHTML = '<span class="micro">Ищем…</span>';
    try {
      const response = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=ru&q=' + encodeURIComponent(query));
      const list = await response.json();
      results.innerHTML = Array.isArray(list) && list.length
        ? list.map((item) => '<button type="button" data-search-result="' + esc(item.lat) + '|' + esc(item.lon) + '|' + esc(item.display_name || '') + '">' + esc(item.display_name || '') + '</button>').join('')
        : '<span class="micro">Ничего не нашлось</span>';
      results.querySelectorAll('[data-search-result]').forEach((button) => {
        button.addEventListener('click', () => {
          const [lat, lng, name] = button.dataset.searchResult.split('|');
          setPicked(Number(lat), Number(lng));
          wrap.querySelector('#place-title').value = name.split(',')[0].slice(0, 80);
          wrap.querySelector('#places-pick-note').textContent = 'Найдено: ' + name;
          map.setView([Number(lat), Number(lng)], 13);
          results.innerHTML = '';
        });
      });
    } catch (error) {
      results.innerHTML = '<span class="micro">Поиск недоступен</span>';
    }
  };
  wrap.querySelector('#place-search-btn').addEventListener('click', search);
  wrap.querySelector('#places-near').addEventListener('click', () => {
    if (!navigator.geolocation) {
      toast('Геолокация недоступна');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        nearLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
        map.setView([nearLocation.lat, nearLocation.lng], 12);
        renderPlacesList();
        toast('Сортировка по расстоянию');
      },
      () => toast('Не удалось определить местоположение')
    );
  });
  wrap.querySelector('#place-search').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      search();
    }
  });

  wrap.querySelector('#place-add').addEventListener('click', async () => {
    const title = wrap.querySelector('#place-title').value.trim();
    if (!title) {
      toast('Введите название');
      return;
    }
    if (!picked) {
      toast('Выберите точку на карте');
      return;
    }
    const id = editingId || uid();
    const existing = editingId ? state.places.find((item) => item.id === editingId) : null;
    const place = existing || {
      id,
      title: '',
      kind: 'been',
      memoryId: '',
      note: '',
      lat: 0,
      lng: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    place.title = title.slice(0, 80);
    place.kind = wrap.querySelector('#place-kind').value === 'wish' ? 'wish' : 'been';
    place.memoryId = wrap.querySelector('#place-memory').value || '';
    place.note = wrap.querySelector('#place-note').value.trim().slice(0, 160);
    place.lat = picked.lat;
    place.lng = picked.lng;
    place.updatedAt = Date.now();
    if (placePhotoData) {
      await putPhoto(id, placePhotoData);
      place.photo = true;
      place.photoUrl = '';
      place.photoEnc = false;
      place.thumbUrl = '';
    }
    if (!existing) state.places.push(place);
    save();
    playSound('success');
    if (place.photo && !place.photoUrl && state.sync.enabled) {
      try { await uploadPhoto(place); saveQuiet(); } catch (error) {}
    }
    drawPlaces();
    renderPlacesList();
    resetForm();
    toast(existing ? 'Место обновлено' : 'Место добавлено');
  });

  drawPlaces();
  renderPlacesList();
  showPhotoPreview();
  setTimeout(() => map.invalidateSize(), 200);
}

function relationshipStatsFor(entries) {
  const log = entries || [];
  const dates = new Set(log.map((entry) => entry.date));
  const cursor = startOfDay(new Date());
  if (!dates.has(iso(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(iso(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  const counts = {};
  const months = {};
  for (const entry of log) {
    counts[entry.mood] = (counts[entry.mood] || 0) + 1;
    const key = String(entry.date).slice(0, 7);
    months[key] = (months[key] || 0) + moodScore(entry.mood);
  }
  let warmMonth = '';
  let warmScore = -1;
  for (const [key, score] of Object.entries(months)) {
    if (score > warmScore) {
      warmScore = score;
      warmMonth = key;
    }
  }
  const days = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() - offset);
    const key = iso(date);
    days.push({
      key,
      label: String(date.getDate()),
      score: log.filter((entry) => entry.date === key).reduce((sum, entry) => sum + moodScore(entry.mood), 0),
    });
  }
  return { total: log.length, streak, warmMonth, counts, days };
}

function relationshipChart(days) {
  const maxScore = Math.max(1, ...days.map((day) => day.score));
  return '<div class="mood-chart">' + days.map((day) =>
    '<div class="mood-bar" title="' + esc(day.key) + '"><i style="height:' + Math.round((day.score / maxScore) * 100) + '%"></i><small>' + day.label + '</small></div>'
  ).join('') + '</div>';
}

async function downloadMonthlyStats() {
  ensureCheckinLog();
  const month = currentMonthKey();
  const ownLog = (state.checkinLog || []).filter((entry) => entry.device === state.deviceId && String(entry.date).startsWith(month));
  const partnerLog = (state.checkinLog || []).filter((entry) => entry.device !== state.deviceId && String(entry.date).startsWith(month));
  const own = relationshipStatsFor(ownLog);
  const partner = relationshipStatsFor(partnerLog);
  const monthMemories = (state.memories || []).filter((memory) => !memory.deleted && String(memory.date).startsWith(month)).length;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#D9435F';
  const accent2 = styles.getPropertyValue('--accent-2').trim() || '#F07A5A';
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(1, accent2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 26px -apple-system, Helvetica, sans-serif';
  ctx.fillText('Д В О Е · ОТЧЁТ ЗА МЕСЯЦ', 70, 100);
  ctx.fillStyle = '#fff';
  ctx.font = '600 66px Georgia, serif';
  ctx.fillText(monthLabel(month), 70, 210);
  ctx.font = '400 30px Georgia, serif';
  ctx.fillText(state.me + ' и ' + state.partner, 74, 265);

  const drawPerson = (title, stats, y) => {
    ctx.fillStyle = '#fff';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText(title, 74, y);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '400 26px -apple-system, Helvetica, sans-serif';
    ctx.fillText('Отметок: ' + stats.total + '   ·   Серия: ' + stats.streak + '   ·   Тёплый месяц: ' + (stats.warmMonth ? monthLabel(stats.warmMonth) : '—'), 74, y + 46);
    const moods = ['🥰', '😊', '😐', '😴', '🥲'];
    ctx.font = '400 30px -apple-system, Helvetica, sans-serif';
    ctx.fillText(moods.map((mood) => mood + ' ' + (stats.counts[mood] || 0)).join('   '), 74, y + 100);
  };
  drawPerson('Ты', own, 410);
  drawPerson(otherName() || 'Партнёр', partner, 620);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 42px Georgia, serif';
  ctx.fillText('Воспоминаний за месяц: ' + monthMemories, 74, 850);
  ctx.font = '400 24px -apple-system, Helvetica, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('наша история · ' + monthLabel(month), 74, 1250);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
  if (!blob) {
    toast('Не получилось собрать отчёт');
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dvoje-report-' + month + '.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast('Отчёт за месяц готов');
}

function openRelationshipStats() {
  ensureCheckinLog();
  const ownLog = (state.checkinLog || []).filter((entry) => entry.device === state.deviceId);
  const partnerLog = (state.checkinLog || []).filter((entry) => entry.device !== state.deviceId);
  const own = relationshipStatsFor(ownLog);
  const partner = relationshipStatsFor(partnerLog);
  const person = (title, stats) => j(
    '<div class="stats-person">',
    '<h3>', esc(title), '</h3>',
    '<div class="stat-line"><span>Серия чек-инов</span><b>', plural(stats.streak, ['день', 'дня', 'дней']), '</b></div>',
    '<div class="stat-line"><span>Всего отметок</span><b>', numberFmt.format(stats.total), '</b></div>',
    '<div class="stat-line"><span>Самый тёплый месяц</span><b>', esc(stats.warmMonth ? monthLabel(stats.warmMonth) : '—'), '</b></div>',
    relationshipChart(stats.days),
    '<div class="mood-counts">',
    CHECKIN_MOODS.map((mood) => '<span>' + mood + ' ' + numberFmt.format(stats.counts[mood] || 0) + '</span>').join(''),
    '</div></div>'
  );
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Статистика отношений</h2>',
    '<p class="sheet-sub">Отдельно у каждого: настроение, серия и тёплый месяц.</p>',
    person('Ты', own),
    person(otherName() || 'Партнёр', partner),
    '<div class="sheet-actions"><button class="btn btn-primary" type="button" data-month-report>Отчёт за месяц картинкой</button></div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-month-report]').addEventListener('click', downloadMonthlyStats);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
}

function questionForDate(date) {
  const day = Math.floor(startOfDay(parseISO(date)).getTime() / 86400000) % QUESTIONS.length;
  return QUESTIONS[(day + QUESTIONS.length) % QUESTIONS.length];
}

function answerFor(date, device) {
  return (state.answers || []).find((entry) => entry && entry.date === date && entry.device === device) || null;
}

function renderQuestion() {
  const date = iso();
  $('#question-text').textContent = questionForDate(date);
  const input = $('#question-answer');
  const mine = answerFor(date, state.deviceId);
  if (input && document.activeElement !== input) input.value = mine ? mine.text : '';
  let partner = null;
  for (const entry of state.answers || []) {
    if (entry && entry.date === date && entry.device !== state.deviceId && entry.text) partner = entry;
  }
  const partnerNode = $('#question-partner');
  if (partnerNode) {
    partnerNode.textContent = partner
      ? (otherName() || 'Партнёр') + ': ' + partner.text
      : 'Вторая половинка ещё не ответила.';
  }
}

function submitQuestionAnswer(event) {
  if (event) event.preventDefault();
  const input = $('#question-answer');
  const text = input.value.trim();
  if (!text) return;
  const date = iso();
  const id = date + ':' + state.deviceId;
  if (!Array.isArray(state.answers)) state.answers = [];
  let entry = state.answers.find((item) => item.id === id);
  if (!entry) {
    entry = { id, date, device: state.deviceId, question: questionForDate(date), createdAt: Date.now() };
    state.answers.push(entry);
  }
  entry.text = text.slice(0, 300);
  entry.updatedAt = Date.now();
  save();
  renderQuestion();
  scheduleSync(200);
  notifyQuestion(text);
  toast('Ответ сохранён');
}

function openQuestionHistory() {
  const dates = new Map();
  for (const entry of state.answers || []) {
    if (!entry || !entry.text || !entry.date) continue;
    if (!dates.has(entry.date)) dates.set(entry.date, []);
    dates.get(entry.date).push(entry);
  }
  const sorted = Array.from(dates.keys()).sort().reverse().slice(0, 30);
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Ответы на вопросы</h2>',
    '<p class="sheet-sub">Ваша история за последние дни.</p>',
    '<div class="question-history-list">',
    sorted.length
      ? sorted.map((date) => {
          const entries = dates.get(date);
          const question = (entries.find((entry) => entry.question) || {}).question || questionForDate(date);
          return j(
            '<div class="question-answer-row">',
            '<b>', esc(formatFull(parseISO(date))), '</b>',
            '<p>', esc(question), '</p>',
            entries.map((entry) => '<p><strong>' + esc(entry.device === state.deviceId ? 'Ты' : (otherName() || 'Партнёр')) + ':</strong> ' + esc(entry.text) + '</p>').join(''),
            '</div>'
          );
        }).join('')
      : '<p class="jar-empty">Пока нет ответов. Начните с сегодняшнего вопроса.</p>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
}

function renderHome() {
  $('#hello').textContent = greeting();
  const todayText = weekdayFmt.format(new Date());
  $('#today-label').textContent = todayText.charAt(0).toUpperCase() + todayText.slice(1);
  $('#hero-names').textContent = state.me + ' и ' + state.partner;
  animateNumber($('#days-count'), daysTogether());
  $('#hero-breakdown').textContent = breakdownText();

  const anniversary = anniversaryNext();
  $('#hero-next').textContent = anniversary
    ? anniversary.days === 0
      ? 'годовщина сегодня'
      : 'до годовщины ' + plural(anniversary.days, ['день', 'дня', 'дней'])
    : '';

  for (const key of Object.keys(COUNTERS)) {
    const node = $('[data-count="' + key + '"]');
    if (node) node.textContent = numberFmt.format(counterTotal(key));
  }
  renderExtraStats();

  $('#compliment-text').textContent = currentCompliment();
  renderFlashback();
  renderIdea();
  renderCheckin();
  renderPoop();
  renderQuestion();

  const event = nextEvent();
  const holder = $('#next-event');
  if (event) {
    holder.innerHTML = j(
      '<article class="card next-event">',
      '<div class="event-emoji" aria-hidden="true">', event.emoji, '</div>',
      '<div class="event-body">',
      '<div class="event-title">', esc(event.title), '</div>',
      '<div class="event-date">', formatFull(event.date),
      event.kind === 'anniversary' ? ' · ' + plural(event.years, ['год', 'года', 'лет']) + ' вместе' : '',
      '</div></div>',
      '<span class="chip">', daysChip(event.days), '</span>',
      '</article>'
    );
  } else {
    holder.innerHTML = '';
  }

  const recent = state.memories.filter((item) => !item.deleted).sort(sortMemories).slice(0, 3);
  const list = $('#home-memories');
  if (recent.length) {
    list.innerHTML = recent.map(miniMemoryMarkup).join('');
    hydratePhotos(list);
  } else {
    list.innerHTML = j(
      '<button class="card empty-mini" type="button" data-add-memory>',
      '<span class="empty-mini-emoji" aria-hidden="true">📷</span>',
      '<span class="empty-mini-body"><b>Добавьте первый момент</b><span>Фото, пара слов — и он останется с вами.</span></span>',
      '</button>'
    );
  }
}

function sortMemories(a, b) {
  const byDate = String(b.date || '').localeCompare(String(a.date || ''));
  if (byDate !== 0) return byDate;
  return (b.createdAt || 0) - (a.createdAt || 0);
}

function miniMemoryMarkup(memory) {
  if (isLocked(memory)) {
    return j(
      '<button class="mini" type="button" data-open-memory="', esc(memory.id), '">',
      '<span class="mini-thumb" aria-hidden="true">🔒</span>',
      '<span class="mini-body">',
      '<span class="mini-title">Капсула времени</span>',
      '<span class="mini-date">откроется ', formatFull(parseISO(memory.openAt)), '</span>',
      '</span>',
      '<span class="mini-arrow" aria-hidden="true">›</span>',
      '</button>'
    );
  }
  const miniCover = coverTag(memory, '');
  const thumb = miniCover
    ? '<span class="mini-thumb">' + miniCover + '</span>'
    : '<span class="mini-thumb" aria-hidden="true">' + (memory.mood || '📷') + '</span>';
  const reactions = reactionSummary(memory);
  const safeReactions = reactions ? esc(reactions) : '';
  return j(
    '<button class="mini" type="button" data-open-memory="', esc(memory.id), '">',
    thumb,
    '<span class="mini-body">',
    '<span class="mini-title">', esc(memory.title), '</span>',
    '<span class="mini-date">', formatMemoryDate(memory.date), memory.mood ? ' · ' + memory.mood : '', safeReactions ? ' · ' + safeReactions : '', '</span>',
    '</span>',
    '<span class="mini-arrow" aria-hidden="true">›</span>',
    '</button>'
  );
}

let feedQuery = '';
let feedFilters = { favorite: false, mood: '', album: '', tag: '', month: '' };

function memoryPlaceTitles(memory) {
  return (state.places || [])
    .filter((place) => place && !place.deleted && place.memoryId === memory.id)
    .map((place) => place.title)
    .join(' ');
}

function memoryMatchesFilters(memory) {
  if (feedFilters.favorite && !memory.favorite) return false;
  if (feedFilters.mood && memory.mood !== feedFilters.mood) return false;
  if (feedFilters.album && memory.album !== feedFilters.album) return false;
  if (feedFilters.tag && !(memory.tags || []).includes(feedFilters.tag)) return false;
  if (feedFilters.month && !String(memory.date || '').startsWith(feedFilters.month)) return false;
  if (feedQuery) {
    const haystack = [memory.title, memory.text, memory.music, memory.album, (memory.tags || []).join(' '), memoryPlaceTitles(memory)].join(' ').toLowerCase();
    if (!haystack.includes(feedQuery)) return false;
  }
  return true;
}

function renderFeedFilters() {
  const moods = $('#filter-mood');
  const albums = $('#filter-album');
  if (!moods || !albums) return;
  moods.innerHTML = '<option value="">Настроение</option>' + MOODS.map((mood) => '<option value="' + mood + '">' + mood + '</option>').join('');
  const albumValues = Array.from(new Set(state.memories.filter((m) => !m.deleted && m.album).map((m) => m.album))).sort();
  albums.innerHTML = '<option value="">Альбом</option>' + albumValues.map((album) => '<option value="' + esc(album) + '">' + esc(album) + '</option>').join('');
  moods.value = feedFilters.mood;
  albums.value = feedFilters.album;
  $('#filter-month').value = feedFilters.month;
  $('#filter-fav').classList.toggle('is-active', feedFilters.favorite);
  const tags = $('#filter-tag');
  if (tags) {
    const tagValues = Array.from(new Set(state.memories.filter((m) => !m.deleted).flatMap((m) => m.tags || []))).sort();
    tags.innerHTML = '<option value="">Тег</option>' + tagValues.map((tag) => '<option value="' + esc(tag) + '">' + esc(tag) + '</option>').join('');
    tags.value = feedFilters.tag || '';
  }
}

function openAlbumsSheet() {
  const albums = new Map();
  for (const memory of state.memories) {
    if (!memory || memory.deleted || !memory.album) continue;
    if (!albums.has(memory.album)) albums.set(memory.album, { name: memory.album, count: 0, cover: null });
    const entry = albums.get(memory.album);
    entry.count += 1;
    if (!entry.cover && (memory.photoUrl || memory.photo || (memory.gallery || []).length)) entry.cover = memory;
  }
  const list = Array.from(albums.values()).sort((a, b) => a.name.localeCompare(b.name));
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Альбомы</h2>',
    '<p class="sheet-sub">Фото и моменты, собранные по альбомам.</p>',
    '<div class="albums-grid">',
    list.length
      ? list.map((album) => j(
          '<button class="album-card" type="button" data-open-album="', esc(album.name), '">',
          album.cover ? coverTag(album.cover, 'album-cover') : '<span class="album-cover" style="display:grid;place-items:center;font-size:32px">📷</span>',
          '<span class="album-body"><b>', esc(album.name), '</b><small>', plural(album.count, ['момент', 'момента', 'моментов']), '</small></span>',
          '</button>'
        )).join('')
      : '<img class="empty-illustration" src="illustrations/empty-albums.svg" alt=""><p class="jar-empty">Пока нет альбомов. Добавьте альбом при создании воспоминания.</p>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  hydratePhotos(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelectorAll('[data-open-album]').forEach((button) => {
    button.addEventListener('click', () => {
      feedFilters = { favorite: false, mood: '', album: button.dataset.openAlbum, tag: '', month: '' };
      feedQuery = '';
      const search = $('#feed-search');
      if (search) search.value = '';
      closeSheet();
      renderFeed();
      toast('Альбом: ' + button.dataset.openAlbum);
    });
  });
}

function renderFeed() {
  const list = $('#feed-list');
  const empty = $('#feed-empty');
  feedQuery = String(feedQuery || '').trim().toLowerCase();
  renderFeedFilters();
  const memories = state.memories
    .filter((item) => !item.deleted)
    .filter(memoryMatchesFilters)
    .sort(sortMemories);
  const filtered = Boolean(feedQuery || feedFilters.favorite || feedFilters.mood || feedFilters.album || feedFilters.tag || feedFilters.month);
  $('#feed-sub').textContent = filtered
    ? (memories.length ? 'Нашли ' + plural(memories.length, ['воспоминание', 'воспоминания', 'воспоминаний']) : 'Ничего не нашлось')
    : memories.length
      ? plural(memories.length, ['воспоминание', 'воспоминания', 'воспоминаний']) + ' в вашей истории'
      : 'Ваша общая история — пока с чистого листа.';
  empty.hidden = memories.length > 0;
  list.hidden = memories.length === 0;
  const emptyText = $('#empty-text');
  const emptyAdd = $('#add-memory-2');
  if (filtered) {
    if (emptyText) emptyText.textContent = 'Ничего не нашлось. Попробуйте изменить фильтры.';
    if (emptyAdd) emptyAdd.hidden = true;
  } else {
    if (emptyText) emptyText.textContent = 'Здесь появятся ваши моменты.';
    if (emptyAdd) emptyAdd.hidden = false;
  }
  list.innerHTML = memories
    .map((memory) => {
      if (isLocked(memory)) {
        return j(
          '<button class="memory locked" type="button" data-open-memory="', esc(memory.id), '">',
          '<span class="memory-lock"><span class="lock-emoji" aria-hidden="true">🔒</span>',
          '<span><b>Капсула времени</b><small>откроется ', formatFull(parseISO(memory.openAt)), '</small></span></span>',
          '</button>'
        );
      }
      const photo = coverTag(memory, 'memory-photo');
      const text = memory.text ? '<span class="memory-text">' + esc(memory.text) + '</span>' : '';
      const reactions = reactionSummary(memory);
      const safeReactions = reactions ? esc(reactions) : '';
      return j(
        '<button class="memory" type="button" data-open-memory="', esc(memory.id), '">',
        photo,
        '<span class="memory-body">',
        '<span class="memory-date">', formatMemoryDate(memory.date), memory.mood ? ' · ' + memory.mood : '', (memory.gallery || []).length ? ' · +' + (memory.gallery || []).length + ' ещё' : '', '</span>',
        '<span class="memory-title">', esc(memory.title), memory.favorite ? '<span class="memory-fav">★</span>' : '', '</span>',
        text,
        safeReactions ? '<span class="memory-reactions">' + safeReactions + '</span>' : '',
        '</span></button>'
      );
    })
    .join('');
  hydratePhotos(list);
}

function renderDates() {
  const anniversary = anniversaryNext();
  const card = $('#anniversary');
  if (anniversary) {
    card.innerHTML = j(
      '<div class="event-emoji" aria-hidden="true">', anniversary.emoji, '</div>',
      '<div class="event-body">',
      '<div class="event-title">', plural(anniversary.years, ['год', 'года', 'лет']), ' вместе</div>',
      '<div class="event-date">', formatFull(anniversary.date), '</div>',
      '</div>',
      '<span class="chip">', daysChip(anniversary.days), '</span>'
    );
  } else {
    card.innerHTML = j(
      '<div class="event-body">',
      '<div class="event-title">Годовщина</div>',
      '<div class="event-date">Укажите дату начала в настройках</div>',
      '</div>'
    );
  }

  renderMonthCalendar();
  const list = $('#dates-list');
  list.innerHTML = upcomingDates()
    .map((item) =>
      j(
        '<button class="date-row" type="button" data-edit-date="', esc(item.id), '">',
        '<span class="event-emoji" aria-hidden="true">', item.emoji || '📅', '</span>',
        '<span class="event-body">',
        '<span class="event-title">', esc(item.title), '</span>',
        '<span class="event-date">', formatFull(item.date), ' · <b class="days">', daysChip(item.days), '</b></span>',
        '</span>',
        '<span class="row-chevron" aria-hidden="true">›</span>',
        '</button>'
      )
    )
    .join('');
}

function renderSummary() {
  const card = $('#summary-card');
  if (!card) return;
  const memories = state.memories.filter((item) => !item.deleted);
  const withPhoto = memories.filter((item) => item.photoUrl || item.photo || (item.gallery || []).length).length;
  const byMonth = new Map();
  for (const item of memories) {
    const key = String(item.date || '').slice(0, 7);
    if (!key) continue;
    byMonth.set(key, (byMonth.get(key) || 0) + 1);
  }
  let topKey = '';
  let topCount = 0;
  byMonth.forEach((count, key) => {
    if (count > topCount) {
      topCount = count;
      topKey = key;
    }
  });
  let topLabel = '—';
  if (topKey) {
    const parts = topKey.split('-').map(Number);
    topLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date(parts[0], parts[1] - 1, 1)).replace(' г.', '');
  }
  const plans = state.plans.filter((plan) => !plan.deleted);
  const done = plans.filter((plan) => plan.done).length;
  card.innerHTML = j(
    '<div class="card-top"><h2>Ваша история в цифрах</h2><button class="link" type="button" data-poster>постер</button></div>',
    '<div class="summary-row"><span>Воспоминаний с фото</span><b>', numberFmt.format(withPhoto), '</b></div>',
    '<div class="summary-row"><span>Самый тёплый месяц</span><b>', esc(topLabel), topCount ? ' · ' + topCount : '', '</b></div>',
    '<div class="summary-row"><span>Планов выполнено</span><b>', done, ' / ', plans.length, '</b></div>'
  );
}

function drawHeart(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  const top = y - size * 0.35;
  ctx.moveTo(x, y + size * 0.55);
  ctx.bezierCurveTo(x - size * 1.1, y - size * 0.15, x - size * 0.55, top - size * 0.45, x, top + size * 0.1);
  ctx.bezierCurveTo(x + size * 0.55, top - size * 0.45, x + size * 1.1, y - size * 0.15, x, y + size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

async function sharePoster() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#D9435F';
  const accent2 = styles.getPropertyValue('--accent-2').trim() || '#F07A5A';
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(1, accent2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1350);

  drawHeart(ctx, 900, 250, 150, 0.12);
  drawHeart(ctx, 120, 1120, 220, 0.10);
  drawHeart(ctx, 980, 1180, 90, 0.14);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '600 26px -apple-system, Helvetica, sans-serif';
  ctx.fillText('Д В О Е', 80, 120);

  ctx.fillStyle = '#FFFFFF';
  let nameSize = 58;
  ctx.font = '600 ' + nameSize + 'px Georgia, serif';
  const names = state.me + ' и ' + state.partner;
  while (ctx.measureText(names).width > 900 && nameSize > 32) {
    nameSize -= 2;
    ctx.font = '600 ' + nameSize + 'px Georgia, serif';
  }
  ctx.fillText(names, 80, 250);

  ctx.font = '600 230px Georgia, serif';
  ctx.fillText(numberFmt.format(daysTogether()), 72, 600);

  ctx.font = '400 56px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText('дней вместе', 80, 680);

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 790);
  ctx.lineTo(1000, 790);
  ctx.stroke();

  const memories = state.memories.filter((item) => !item.deleted && !isLocked(item));
  const withPhoto = memories.filter((item) => item.photoUrl || item.photo).length;
  const stats = [
    [numberFmt.format(memories.length), 'воспоминаний'],
    [numberFmt.format(withPhoto), 'с фотографиями'],
    [numberFmt.format(counterTotal('hug') + counterTotal('kiss')), 'нежностей'],
  ];
  stats.forEach((stat, index) => {
    const x = 80 + index * 320;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 64px Georgia, serif';
    ctx.fillText(stat[0], x, 910);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '400 26px -apple-system, Helvetica, sans-serif';
    ctx.fillText(stat[1], x, 955);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '400 26px -apple-system, Helvetica, sans-serif';
  ctx.fillText('наша история · ' + new Date().getFullYear(), 80, 1250);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
  if (!blob) {
    toast('Не получилось собрать постер');
    return;
  }
  const file = new File([blob], 'dvoje-itogi.png', { type: 'image/png' });
  let canShare = false;
  try {
    canShare = Boolean(navigator.canShare) && navigator.canShare({ files: [file] });
  } catch (error) {
    canShare = false;
  }
  if (canShare) {
    try {
      await navigator.share({ files: [file], title: 'Наши итоги' });
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dvoje-itogi.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Постер сохранён в файлы');
}

function renderWishes() {
  const holder = $('#wishes-list');
  if (!holder) return;
  const list = state.wishes.filter((wish) => !wish.deleted);
  const total = list.reduce((sum, wish) => sum + (Number(wish.price) || 0), 0);
  const badge = $('#wishes-total');
  if (badge) badge.textContent = numberFmt.format(total) + ' ₴';
  if (!list.length) {
    holder.innerHTML = '<li class="wishes-empty">Пока пусто. Что хочется купить или куда поехать?</li>';
    return;
  }
  holder.innerHTML = list
    .map((wish) =>
      j(
        '<li class="wish-row ', wish.done ? 'done' : '', '" data-wish="', esc(wish.id), '">',
        '<button class="check" type="button" data-wish-toggle="', esc(wish.id), '" aria-label="Куплено">✓</button>',
        '<span class="plan-text">', esc(wish.title), '</span>',
        wish.price ? '<span class="wish-price">' + numberFmt.format(wish.price) + ' ₴</span>' : '',
        '<button class="row-delete" type="button" data-wish-delete="', esc(wish.id), '" aria-label="Удалить">×</button>',
        '</li>'
      )
    )
    .join('');
}

function reactionButtonsMarkup(memory) {
  const mine = (memory.reactions || {})[state.deviceId] || '';
  const counts = {};
  for (const emoji of Object.values(memory.reactions || {})) {
    if (!emoji) continue;
    counts[emoji] = (counts[emoji] || 0) + 1;
  }
  return REACTIONS.map((emoji) =>
    j(
      '<button class="reaction ', emoji === mine ? 'is-mine' : '', '" type="button" data-react="', esc(emoji), '">',
      esc(emoji),
      counts[emoji] ? ' <small>' + counts[emoji] + '</small>' : '',
      '</button>'
    )
  ).join('');
}

function renderVersionWarning() {
  const node = $('#version-warning');
  if (!node) return;
  const partnerLastSeen = Object.entries(state.lastSeen || {}).filter(([device, at]) => device !== state.deviceId && Number(at) > 0);
  const partnerVersions = Object.entries(state.versions || {}).filter(([device, entry]) => device !== state.deviceId && entry && Number(entry.build) > 0);
  const latest = partnerVersions.sort((a, b) => (Number(b[1].at) || 0) - (Number(a[1].at) || 0))[0];
  if (!partnerLastSeen.length && !latest) {
    node.hidden = true;
    return;
  }
  if (!latest) {
    node.hidden = false;
    node.textContent = 'Не удалось определить версию у партнёра. Попросите обновить приложение до последней.';
    return;
  }
  if (Number(latest[1].build) < APP_BUILD) {
    node.hidden = false;
    node.textContent = 'У партнёра старая версия приложения. Новые фото, видео и сообщения могут не открываться — попросите обновить.';
    return;
  }
  node.hidden = true;
}

function renderUs() {
  const days = daysTogether();
  const weeks = Math.floor(days / 7);
  const hugs = counterTotal('hug');
  const kisses = counterTotal('kiss');
  const loves = counterTotal('love');
  const memoryCount = state.memories.filter((item) => !item.deleted).length;
  const stats = [
    [days, plural(days, ['день', 'дня', 'дней']) + ' вместе'],
    [weeks, plural(weeks, ['неделя', 'недели', 'недель']) + ' вместе'],
    [memoryCount, plural(memoryCount, ['воспоминание', 'воспоминания', 'воспоминаний'])],
    [hugs, plural(hugs, ['обнимашка', 'обнимашки', 'обнимашек'])],
    [kisses, plural(kisses, ['поцелуй', 'поцелуя', 'поцелуев'])],
    [loves, '«люблю»'],
  ];
  $('#stats').innerHTML = stats
    .map((stat) => '<div class="stat"><b>' + numberFmt.format(stat[0]) + '</b><span>' + stat[1] + '</span></div>')
    .join('');

  $('#us-sub').textContent = state.start
    ? 'Ваша история началась ' + formatFull(parseISO(state.start))
    : '';

  const activePlans = state.plans.filter((plan) => !plan.deleted);
  const done = activePlans.filter((plan) => plan.done).length;
  $('#plans-progress').textContent = done + ' / ' + activePlans.length;
  const plans = $('#plans-list');
  if (activePlans.length) {
    plans.innerHTML = activePlans
      .map((plan) =>
        j(
          '<li class="', plan.done ? 'done' : '', '" data-plan="', esc(plan.id), '">',
          '<button class="check" type="button" data-plan-toggle="', esc(plan.id), '" aria-label="',
          plan.done ? 'Снять отметку' : 'Отметить выполненным', '">✓</button>',
          '<span class="plan-text">', esc(plan.text), plan.date ? '<small class="plan-date" style="display:block;color:var(--muted);font-size:10px">' + esc(formatMemoryDate(plan.date)) + '</small>' : '', '</span>',
          '<button class="row-delete" type="button" data-plan-delete="', esc(plan.id), '" aria-label="Удалить план">×</button>',
          '</li>'
        )
      )
      .join('');
  } else {
    plans.innerHTML = '<li class="plans-empty">Пока пусто. Что вы давно хотели сделать вдвоём?</li>';
  }

  $('#set-me').value = state.me;
  $('#set-partner').value = state.partner;
  const startInput = $('#set-start');
  startInput.value = state.start;
  startInput.max = iso();
  $$('#theme-switch button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.themeValue === state.theme);
  });
  $$('#accent-switch button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.accentValue === state.accent);
  });
  $$('#role-switch button').forEach((button) => {
    const value = button.dataset.role;
    button.textContent = value === 'me' ? (state.me || 'Я') : (state.partner || 'Партнёр');
    button.classList.toggle('is-active', state.role === value);
  });

  const soundBtn = $('#sound-btn');
  if (soundBtn) soundBtn.textContent = state.sound ? 'Включены' : 'Выключены';
  const pushBtn = $('#push-btn');
  if (pushBtn) pushBtn.textContent = pushSupported() ? (pushEnabled() ? 'Включены' : 'Включить') : 'Недоступно';
  const lockStatus = $('#lock-status');
  if (lockStatus) {
    lockStatus.textContent = lockConfig
      ? (lockRemembered()
        ? 'Включён: код не спрашивают на этом телефоне до конца года.'
        : 'Включён: код спросят при следующем запуске.')
      : 'Выключен. Можно поставить код на вход.';
  }
  const versionNode = $('#app-version');
  if (versionNode) versionNode.textContent = 'Версия ' + APP_VERSION;
  renderVersionWarning();
  renderSummary();
  renderSync();
  renderWishes();
  renderJar();
}

let currentIdea = null;

function nextDateIdea() {
  const pool = DATE_IDEAS.filter((idea) => idea !== currentIdea);
  currentIdea = pool[Math.floor(Math.random() * pool.length)] || DATE_IDEAS[0];
  renderIdea();
}

function renderIdea() {
  if (!currentIdea) currentIdea = DATE_IDEAS[Math.floor(Math.random() * DATE_IDEAS.length)];
  const emoji = $('#idea-emoji');
  if (!emoji) return;
  emoji.textContent = currentIdea.emoji;
  $('#idea-title').textContent = currentIdea.title;
  $('#idea-text').textContent = currentIdea.text;
}

function jarTotal() {
  return (state.jar && state.jar.entries ? state.jar.entries : [])
    .filter((entry) => entry && !entry.deleted)
    .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
}

function money(value) {
  return numberFmt.format(Math.round(Number(value) || 0)) + ' ₴';
}

function renderJar() {
  const totalNode = $('#jar-total');
  if (!totalNode) return;
  const total = jarTotal();
  const goal = Number(state.jar && state.jar.goal) || 0;
  totalNode.textContent = money(total);
  const goalNode = $('#jar-goal');
  if (goalNode) {
    goalNode.textContent = goal
      ? (total >= goal ? 'Цель ' + money(goal) + ' — накоплено 🎉' : 'Цель ' + money(goal) + ' · осталось ' + money(goal - total))
      : 'На счастливую жизнь';
  }
  const fill = $('#jar-fill');
  if (fill) fill.style.width = (goal ? Math.min(100, Math.round((total / goal) * 100)) : (total ? 100 : 0)) + '%';
}

function openJarSheet() {
  if (!state.jar || typeof state.jar !== 'object') state.jar = { goal: 0, goalUpdatedAt: 0, entries: [] };
  if (!Array.isArray(state.jar.entries)) state.jar.entries = [];
  const entries = (state.jar.entries ? state.jar.entries : [])
    .filter((entry) => entry && !entry.deleted)
    .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
  const total = jarTotal();
  const goal = Number(state.jar && state.jar.goal) || 0;
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>🏺 Банка</h2>',
    '<p class="sheet-sub">Откладывайте на счастливую жизнь вдвоём.</p>',
    '<p class="jar-total">', money(total), '</p>',
    '<p class="jar-goal">', goal ? 'Цель: ' + money(goal) : 'Цель пока не задана', '</p>',
    '<div class="jar-progress"><span class="jar-fill" style="width:', (goal ? Math.min(100, Math.round((total / goal) * 100)) : (total ? 100 : 0)), '%"></span></div>',
    '<form id="jar-deposit" class="jar-form">',
    '<input id="jar-amount" type="number" inputmode="numeric" min="1" max="9999999" placeholder="Сумма ₴" aria-label="Сумма">',
    '<input id="jar-note" maxlength="60" placeholder="На что" aria-label="Заметка">',
    '<button class="icon-btn small" type="submit" aria-label="Отложить">+</button>',
    '</form>',
    '<div class="jar-list">',
    entries.length
      ? entries.slice(0, 30).map((entry) =>
          j(
            '<div class="jar-row"><span>', esc(entry.note || 'Пополнение'), '<small>', formatFull(parseISO(iso(new Date(Number(entry.createdAt) || Date.now())))), '</small></span>',
            '<b>', money(entry.amount), '</b>',
            '<button class="row-delete" type="button" data-jar-delete="', esc(entry.id), '" aria-label="Удалить">×</button>',
            '</div>'
          )).join('')
      : '<p class="jar-empty">Пока пусто. Первое пополнение — самое приятное.</p>',
    '</div>',
    '<form id="jar-goal-form" class="jar-goal-form">',
    '<input id="jar-goal-input" type="number" inputmode="numeric" min="0" max="9999999" placeholder="Цель, ₴" value="', goal || '', '" aria-label="Цель">',
    '<button class="btn btn-soft small" type="submit">Сохранить цель</button>',
    '</form>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('#jar-deposit').addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Math.round(Number(wrap.querySelector('#jar-amount').value));
    if (!amount || amount < 1) {
      toast('Введите сумму');
      return;
    }
    state.jar.entries.push({
      id: uid(),
      amount: Math.min(amount, 9999999),
      note: wrap.querySelector('#jar-note').value.trim().slice(0, 60),
      device: state.deviceId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    save();
    renderJar();
    closeSheet();
    openJarSheet();
    playSound('success');
  });
  wrap.querySelector('#jar-goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    state.jar.goal = Math.max(0, Math.round(Number(wrap.querySelector('#jar-goal-input').value) || 0));
    state.jar.goalUpdatedAt = Date.now();
    save();
    renderJar();
    closeSheet();
    openJarSheet();
    toast('Цель сохранена');
  });
  wrap.querySelectorAll('[data-jar-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const entry = state.jar.entries.find((item) => item.id === button.dataset.jarDelete);
      if (!entry) return;
      entry.deleted = true;
      entry.updatedAt = Date.now();
      save();
      renderJar();
      closeSheet();
      openJarSheet();
    });
  });
}

let chatPanelMode = '';
let chatReplyTo = '';
let chatQuery = '';
let lastTypingSent = 0;
let typingTimer = null;
let lastReadSent = 0;
let voiceRecorder = null;
let voiceStream = null;
let voiceChunks = [];
let voiceStartedAt = 0;
let voiceTimer = null;
let voiceCancel = false;
let voiceStarting = false;
let activeStickerPack = 'bunny';

function notifyChat(preview) {
  if (!state.sync.enabled) return;
  fetch(syncBase() + '/functions/v1/couple-push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: state.sync.key,
      Authorization: 'Bearer ' + state.sync.key,
    },
    body: JSON.stringify({
      code: state.sync.code,
      from: state.deviceId,
      name: myName(),
      kind: 'chat',
      text: String(preview || 'Новое сообщение').slice(0, 120),
    }),
  }).catch(() => {});
}

function applyChatTheme() {
  const view = $('#view-chat');
  if (view) view.dataset.chatTheme = state.chatTheme || 'default';
}

function closeChatPanel() {
  const panel = $('#chat-panel');
  if (panel) panel.hidden = true;
  chatPanelMode = '';
}

function openChatPanel(mode) {
  const panel = $('#chat-panel');
  if (!panel) return;
  if (chatPanelMode === mode && !panel.hidden) {
    closeChatPanel();
    return;
  }
  chatPanelMode = mode;
  panel.hidden = false;
  if (mode === 'emoji') renderEmojiPanel();
  else renderStickerPanel();
}

function renderEmojiPanel() {
  const panel = $('#chat-panel');
  if (!panel) return;
  const emojis = ['❤️', '😂', '🥰', '😘', '🤗', '😎', '🔥', '✨', '💋', '🌸', '🍕', '🎉', '🐱', '💨', '💩', '👍', '🙈', '🥲', '🌙', '☀️', '💐', '🎁', '🥳', '😴'];
  panel.innerHTML = '<div class="emoji-grid">' +
    emojis.map((emoji) => '<button type="button" data-emoji="' + emoji + '" aria-label="' + emoji + '">' + emoji + '</button>').join('') +
    '</div>';
  panel.querySelectorAll('[data-emoji]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = $('#chat-input');
      input.value += button.dataset.emoji;
      input.focus();
      closeChatPanel();
    });
  });
}

function renderStickerPanel() {
  const panel = $('#chat-panel');
  if (!panel) return;
  if (!STICKER_PACKS.some((pack) => pack.id === activeStickerPack)) activeStickerPack = STICKER_PACKS[0].id;
  const pack = STICKER_PACKS.find((item) => item.id === activeStickerPack);
  panel.innerHTML =
    '<div class="sticker-tabs">' +
    STICKER_PACKS.map((item) => '<button type="button" class="' + (item.id === activeStickerPack ? 'is-active' : '') + '" data-sticker-pack="' + item.id + '">' + item.emoji + ' ' + item.name + '</button>').join('') +
    '</div><div class="sticker-grid">' +
    pack.stickers.map((sticker) => '<button type="button" class="sticker-item" data-sticker="' + sticker.id + '"><img class="sticker-thumb" src="' + sticker.src + '" alt="' + esc(sticker.caption) + '"></button>').join('') +
    '</div>';
  panel.querySelectorAll('[data-sticker-pack]').forEach((button) => {
    button.addEventListener('click', () => {
      activeStickerPack = button.dataset.stickerPack;
      renderStickerPanel();
    });
  });
  panel.querySelectorAll('[data-sticker]').forEach((button) => {
    button.addEventListener('click', () => sendSticker(button.dataset.sticker));
  });
}

let presenceTimer = null;

function relativeSeen(ms) {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  if (minutes < 1) return 'только что';
  if (minutes < 60) return plural(minutes, ['минуту', 'минуты', 'минут']);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, ['час', 'часа', 'часов']);
  return plural(Math.floor(hours / 24), ['день', 'дня', 'дней']);
}

function renderChatPresence() {
  const node = $('#chat-presence');
  if (!node) return;
  const entries = Object.entries(state.lastSeen || {})
    .filter(([device, timestamp]) => device !== state.deviceId && Number(timestamp) > 0)
    .map(([, timestamp]) => Number(timestamp));
  if (!entries.length) {
    node.hidden = true;
    return;
  }
  const latest = Math.max(...entries);
  const diff = Date.now() - latest;
  const name = otherName() || 'Партнёр';
  node.hidden = false;
  node.textContent = diff < 180000
    ? name + ' в сети'
    : name + ' был(а) в сети ' + relativeSeen(diff) + ' назад';
}

function touchPresence(force) {
  if (!state.sync || !state.sync.enabled || !navigator.onLine) return;
  const now = Date.now();
  if (!force && now - (Number(state.lastSeen && state.lastSeen[state.deviceId]) || 0) < 90000) return;
  if (!state.lastSeen) state.lastSeen = {};
  state.lastSeen[state.deviceId] = now;
  if (!state.versions) state.versions = {};
  state.versions[state.deviceId] = { build: APP_BUILD, at: now };
  saveQuiet();
  dirty = true;
  scheduleSync(300);
}

function startPresence() {
  touchPresence();
  clearInterval(presenceTimer);
  presenceTimer = setInterval(() => {
    renderChatPresence();
    if (document.visibilityState === 'visible') touchPresence();
  }, 30000);
}

function renderChatBadge() {
  const badge = $('#chat-badge');
  if (!badge) return;
  const active = !$('#view-chat').hidden;
  if (active) {
    if (Date.now() - (Number(state.chatSeenAt) || 0) > 1000) {
      state.chatSeenAt = Date.now();
      saveQuiet();
    }
    badge.hidden = true;
    return;
  }
  const seen = Number(state.chatSeenAt) || 0;
  const unseen = (state.messages || []).filter((message) =>
    message && !message.deleted && message.device !== state.deviceId && (Number(message.createdAt) || 0) > seen
  ).length;
  badge.hidden = !unseen;
  badge.textContent = unseen > 9 ? '9+' : String(unseen);
}

function renderPending() {
  const node = $('#chat-pending');
  if (!node) return;
  if (!state.sync.enabled || !dirty) {
    node.hidden = true;
    return;
  }
  node.hidden = false;
  node.classList.toggle('is-error', syncStatus === 'error');
  node.textContent = syncStatus === 'syncing' ? '● отправляется…' : '● не отправлено';
}

function chatAuthor(message) {
  return message && message.device === state.deviceId ? 'Ты' : (otherName() || 'Партнёр');
}

function chatPreview(message) {
  if (!message) return 'Сообщение';
  if (message.deleted) return 'Сообщение удалено';
  if (message.type === 'photo') return message.caption ? message.caption : 'Фото';
  if (message.type === 'video') return message.caption ? message.caption : 'Видео';
  if (message.type === 'voice') return 'Голосовое сообщение';
  if (message.type === 'sticker') {
    const sticker = stickerById(message.sticker);
    return sticker ? 'Стикер: ' + sticker.caption : 'Стикер';
  }
  return String(message.text || '').slice(0, 80);
}

function chatReplyMarkup(message) {
  if (!message.replyTo) return '';
  const target = (state.messages || []).find((item) => item.id === message.replyTo);
  return j(
    '<div class="chat-quote"><b>', esc(target ? chatAuthor(target) : 'Сообщение'), '</b>',
    '<span>', esc(target ? chatPreview(target) : 'Сообщение удалено'), '</span></div>'
  );
}

function chatReactionsMarkup(message) {
  const counts = {};
  for (const emoji of Object.values(message.reactions || {})) {
    if (!emoji) continue;
    counts[emoji] = (counts[emoji] || 0) + 1;
  }
  const parts = Object.entries(counts);
  if (!parts.length) return '';
  return '<div class="chat-reactions">' +
    parts.map(([emoji, count]) => '<span class="chat-reaction">' + emoji + (count > 1 ? ' ' + count : '') + '</span>').join('') +
    '</div>';
}

function chatMoreMarkup(message) {
  return '<button class="chat-more" type="button" data-chat-actions="' + esc(message.id) + '" aria-label="Действия с сообщением">⋯</button>';
}

function renderReplyBar() {
  const bar = $('#chat-reply-bar');
  if (!bar) return;
  const target = chatReplyTo ? (state.messages || []).find((message) => message.id === chatReplyTo) : null;
  if (!target) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  $('#chat-reply-name').textContent = chatAuthor(target);
  $('#chat-reply-text').textContent = chatPreview(target);
}

function setChatReply(messageId) {
  chatReplyTo = messageId || '';
  renderReplyBar();
  const input = $('#chat-input');
  if (input) input.focus();
}

function clearChatReply() {
  chatReplyTo = '';
  renderReplyBar();
}

function renderPinned() {
  const node = $('#chat-pinned');
  if (!node) return;
  const pinned = (state.messages || []).filter((message) => message && !message.deleted && message.pinned).slice(-3).reverse();
  if (!pinned.length) {
    node.hidden = true;
    node.innerHTML = '';
    return;
  }
  node.hidden = false;
  node.innerHTML = '<div class="chat-pinned-title">📌 Закреплено</div>' + pinned.map((message) => j(
    '<div class="pinned-item"><span>', esc(chatPreview(message)), '</span><button type="button" data-unpin="', esc(message.id), '" aria-label="Открепить">×</button></div>'
  )).join('');
  node.querySelectorAll('[data-unpin]').forEach((button) => {
    button.addEventListener('click', () => togglePin(button.dataset.unpin));
  });
}

function togglePin(messageId) {
  const message = (state.messages || []).find((item) => item.id === messageId);
  if (!message) return;
  message.pinned = !message.pinned;
  message.updatedAt = Date.now();
  save();
  renderChat();
  scheduleSync(200);
  toast(message.pinned ? 'Закреплено' : 'Откреплено');
}

function partnerReadAt() {
  const entries = Object.entries(state.lastRead || {})
    .filter(([device, timestamp]) => device !== state.deviceId && Number(timestamp) > 0)
    .map(([, timestamp]) => Number(timestamp));
  return entries.length ? Math.max(...entries) : 0;
}

function touchRead() {
  if (!state.sync || !state.sync.enabled) return;
  const now = Date.now();
  if (now - lastReadSent < 5000) return;
  lastReadSent = now;
  if (!state.lastRead) state.lastRead = {};
  state.lastRead[state.deviceId] = now;
  saveQuiet();
  dirty = true;
  scheduleSync(300);
  if (realtimeReady) {
    realtimeSend({
      topic: realtimeTopic,
      event: 'broadcast',
      payload: { type: 'broadcast', event: 'read', payload: { device: state.deviceId, at: now } },
      ref: String(++realtimeRef),
    });
  }
}

function showTyping(name) {
  const node = $('#chat-typing');
  if (!node) return;
  node.textContent = (name || otherName() || 'Партнёр') + ' печатает…';
  node.hidden = false;
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => { node.hidden = true; }, 2500);
}

function sendTyping() {
  if (!state.sync.enabled || !realtimeReady) return;
  const now = Date.now();
  if (now - lastTypingSent < 1200) return;
  lastTypingSent = now;
  realtimeSend({
    topic: realtimeTopic,
    event: 'broadcast',
    payload: { type: 'broadcast', event: 'typing', payload: { name: myName() } },
    ref: String(++realtimeRef),
  });
}

function shareChatMessage(message) {
  const text = message.text ? message.text : chatPreview(message);
  if (navigator.share) {
    navigator.share({ title: 'Двое', text }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => toast('Скопировано')).catch(() => {});
  } else {
    toast('Не получилось поделиться');
  }
}

function scrollChatToBottom() {
  const list = $('#chat-list');
  if (!list) return;
  const bottom = list.getBoundingClientRect().bottom + window.scrollY;
  window.scrollTo({ top: Math.max(0, bottom + 86 - window.innerHeight), behavior: 'auto' });
}

function renderChat(forceScroll) {
  const list = $('#chat-list');
  if (!list) return;
  const chatActive = !$('#view-chat').hidden;
  const previousScroll = window.scrollY;
  const nearBottom = chatActive && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 160;
  applyChatTheme();
  renderChatPresence();
  renderPinned();
  if (!$('#view-chat').hidden) touchRead();
  const messages = (state.messages || [])
    .filter((message) => message && !message.deleted && (message.text || ['photo', 'video', 'sticker', 'voice'].includes(message.type)))
    .filter((message) => !chatQuery || (message.text || chatPreview(message)).toLowerCase().includes(chatQuery))
    .sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
  if (!messages.length) {
    list.dataset.lastId = '';
    list.innerHTML = '<img class="empty-illustration" src="illustrations/empty-chat.svg" alt="">' + '<p class="chat-empty">' + (chatQuery ? 'Ничего не нашлось.' : 'Пока пусто. Напиши первое сообщение 💌') + '</p>';
    renderChatBadge();
    renderPending();
    renderReplyBar();
    return;
  }
  const lastId = messages[messages.length - 1].id;
  const changed = list.dataset.lastId !== lastId;
  list.dataset.lastId = lastId;
  let lastDay = '';
  list.innerHTML = messages.map((message) => {
    const created = new Date(Number(message.createdAt) || Date.now());
    const day = iso(created);
    const mine = message.device === state.deviceId;
    const time = created.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const edited = message.editedAt ? ' · изм.' : '';
    const readMark = mine ? (partnerReadAt() >= (Number(message.createdAt) || 0) ? ' ✓✓' : ' ✓') : '';
    const reactions = chatReactionsMarkup(message);
    const more = chatMoreMarkup(message);
    let prefix = '';
    if (day !== lastDay) {
      lastDay = day;
      prefix = '<div class="chat-day">' + esc(formatFull(parseISO(day))) + '</div>';
    }
    if (message.type === 'sticker') {
      const sticker = stickerById(message.sticker);
      if (!sticker) return prefix;
      return prefix + j(
        '<div class="chat-bubble is-sticker ', mine ? 'is-mine' : '', '">',
        chatReplyMarkup(message),
        '<div class="sticker-card"><img class="sticker-image" src="', sticker.src, '" alt="', esc(sticker.caption), '"></div>',
        '<span class="chat-time">', time, edited, readMark, '</span>',
        reactions,
        more,
        '</div>'
      );
    }
    if (message.type === 'video') {
      const video = message.videoUrl
        ? (message.videoEnc
          ? '<video class="chat-video" controls playsinline preload="metadata" data-enc-video="' + esc(message.videoUrl) + '" data-mime="' + esc(message.mime || 'video/mp4') + '"></video>'
          : '<video class="chat-video" controls playsinline preload="metadata" src="' + esc(message.videoUrl) + '"></video>')
        : '<video class="chat-video" controls playsinline preload="metadata" data-local-video="' + esc(message.id) + '"></video>';
      return prefix + j(
        '<div class="chat-bubble has-photo ', mine ? 'is-mine' : '', '">',
        chatReplyMarkup(message),
        '<div class="chat-media-open" data-media-message="', esc(message.id), '">', video, '</div>',
        message.caption ? '<div class="chat-caption">' + esc(message.caption) + '</div>' : '',
        '<span class="chat-time">', time, edited, readMark, '</span>',
        reactions,
        more,
        '</div>'
      );
    }
    if (message.type === 'photo') {
      const photo = photoTag(message, 'chat-photo', true);
      return prefix + j(
        '<div class="chat-bubble has-photo ', mine ? 'is-mine' : '', '">',
        chatReplyMarkup(message),
        '<div class="chat-media-open" data-media-message="', esc(message.id), '">', photo, '</div>',
        message.caption ? '<div class="chat-caption">' + esc(message.caption) + '</div>' : '',
        '<span class="chat-time">', time, edited, readMark, '</span>',
        reactions,
        more,
        '</div>'
      );
    }
    if (message.type === 'voice') {
      const audio = message.audioUrl
        ? '<audio class="chat-audio" controls preload="metadata" src="' + esc(message.audioUrl) + '"></audio>'
        : '<audio class="chat-audio" controls preload="metadata" data-audio="' + esc(message.id) + '"></audio>';
      return prefix + j(
        '<div class="chat-bubble has-audio ', mine ? 'is-mine' : '', '">',
        chatReplyMarkup(message),
        audio,
        '<span class="chat-time">', time, edited, readMark, '</span>',
        reactions,
        more,
        '</div>'
      );
    }
    return prefix + j(
      '<div class="chat-bubble ', mine ? 'is-mine' : '', '">',
      chatReplyMarkup(message),
      esc(message.text),
      '<span class="chat-time">', time, edited, readMark, '</span>',
      reactions,
      more,
      '</div>'
    );
  }).join('');
  const hydrateDone = hydratePhotos(list);
  hydrateAudio(list);
  list.querySelectorAll('audio').forEach(attachAudioRecovery);
  renderChatBadge();
  renderPending();
  renderReplyBar();
  const shouldScroll = Boolean(forceScroll || (changed && nearBottom));
  if (chatActive) {
    if (!shouldScroll) window.scrollTo(0, previousScroll);
    requestAnimationFrame(() => {
      if (shouldScroll) scrollChatToBottom();
      else window.scrollTo(0, previousScroll);
    });
    Promise.resolve(hydrateDone).then(() => {
      if (shouldScroll) scrollChatToBottom();
      else window.scrollTo(0, previousScroll);
    }).catch(() => {});
    if (shouldScroll) {
      list.querySelectorAll('img, video').forEach((media) => {
        media.addEventListener('loadedmetadata', scrollChatToBottom, { once: true });
        media.addEventListener('load', scrollChatToBottom, { once: true });
      });
    }
  }
}

function sendChat(event) {
  if (event) event.preventDefault();
  const input = $('#chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  if (!Array.isArray(state.messages)) state.messages = [];
  state.messages.push({
    id: uid(),
    type: 'text',
    text: text.slice(0, 500),
    replyTo: chatReplyTo || '',
    device: state.deviceId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  input.value = '';
  save();
  renderChat(true);
  scheduleSync(200);
  notifyChat(text);
  const typingNode = $('#chat-typing');
  if (typingNode) typingNode.hidden = true;
  clearChatReply();
}

function sendSticker(stickerId) {
  const sticker = stickerById(stickerId);
  if (!sticker) return;
  if (!Array.isArray(state.messages)) state.messages = [];
  state.messages.push({
    id: uid(),
    type: 'sticker',
    sticker: sticker.id,
    text: '',
    replyTo: chatReplyTo || '',
    device: state.deviceId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  save();
  renderChat(true);
  scheduleSync(200);
  notifyChat('Стикер: ' + sticker.caption);
  closeChatPanel();
  clearChatReply();
  playSound('sparkle');
}

async function sendChatPhoto(file) {
  if (!file) return;
  if (file.type && file.type.startsWith('video/')) {
    await sendChatVideo(file);
    return;
  }
  if (!file.type || !file.type.startsWith('image/')) {
    toast('Выбери фото или видео');
    return;
  }
  try {
    const id = uid();
    const dataUrl = await compressImage(file, 1200, 0.8);
    await putPhoto(id, dataUrl);
    if (!Array.isArray(state.messages)) state.messages = [];
    const message = {
      id,
      type: 'photo',
      photo: true,
      photoUrl: '',
      text: '',
      caption: '',
      replyTo: chatReplyTo || '',
      device: state.deviceId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    state.messages.push(message);
    save();
    renderChat(true);
    scheduleSync(200);
    notifyChat('Фото');
    clearChatReply();
    if (state.sync.enabled) {
      try {
        const url = await uploadPhoto(message);
        if (url) {
          message.photoUrl = url;
          message.photo = true;
          message.updatedAt = Date.now();
          await delPhoto(id);
          saveQuiet();
          renderChat(true);
          scheduleSync(200);
        }
      } catch (error) {}
    }
  } catch (error) {
    toast('Не получилось отправить фото');
  }
}

async function uploadChatVideo(message, dataUrl) {
  if (!state.sync.enabled) return '';
  const folder = await roomFolder();
  const ext = (message.mime || '').includes('webm') ? 'webm' : 'mp4';
  const path = folder + '/' + message.id + '.' + ext + '.enc';
  const response = await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
    method: 'POST',
    headers: { ...syncHeaders(), 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' },
    body: await encryptBlob(dataUrlToBlob(dataUrl)),
  });
  if (!response.ok) throw new Error('video upload ' + response.status);
  message.videoUrl = syncBase() + '/storage/v1/object/public/memories/' + path;
  message.videoEnc = true;
  message.updatedAt = Date.now();
  saveQuiet();
  renderChat(true);
  scheduleSync(200);
  return message.videoUrl;
}

async function sendChatVideo(file) {
  if (file.size > 40 * 1024 * 1024) {
    toast('Видео слишком большое (макс. 40 МБ)');
    return;
  }
  try {
    const dataUrl = await blobToDataUrl(file);
    const duration = await new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => resolve(video.duration || 0);
      video.onerror = () => resolve(0);
      video.src = dataUrl;
    });
    if (duration > 60) {
      toast('Видео длиннее 60 секунд');
      return;
    }
    const id = uid();
    await putPhoto(id, dataUrl);
    if (!Array.isArray(state.messages)) state.messages = [];
    const message = {
      id,
      type: 'video',
      videoUrl: '',
      videoEnc: false,
      mime: file.type || 'video/mp4',
      duration: Math.round(duration),
      text: '',
      caption: '',
      replyTo: chatReplyTo || '',
      device: state.deviceId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    state.messages.push(message);
    save();
    renderChat(true);
    scheduleSync(200);
    notifyChat('Видео');
    clearChatReply();
    if (state.sync.enabled) {
      try {
        await uploadChatVideo(message, dataUrl);
      } catch (error) {}
    }
  } catch (error) {
    toast('Не получилось отправить видео');
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function uploadChatVoice(message, dataUrl) {
  if (!state.sync.enabled) return '';
  const folder = await roomFolder();
  const mime = message.audioMime || 'audio/webm';
  const ext = mime.includes('wav') ? 'wav' : mime.includes('mp4') ? 'm4a' : 'webm';
  const path = folder + '/' + message.id + '.' + ext;
  const response = await fetch(syncBase() + '/storage/v1/object/memories/' + path, {
    method: 'POST',
    headers: { ...syncHeaders(), 'Content-Type': mime, 'x-upsert': 'true' },
    body: dataUrlToBlob(dataUrl),
  });
  if (!response.ok) throw new Error('voice upload ' + response.status);
  const url = syncBase() + '/storage/v1/object/public/memories/' + path;
  message.audioUrl = url;
  message.updatedAt = Date.now();
  await delPhoto(message.id);
  saveQuiet();
  renderChat(true);
  scheduleSync(200);
  return url;
}

function writeWavString(view, offset, text) {
  for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
}

async function blobToWav(blob) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) throw new Error('no audio context');
  const ctx = new Ctx();
  try {
    const buffer = await ctx.decodeAudioData((await blob.arrayBuffer()).slice(0));
    const rate = 22050;
    const length = Math.max(1, Math.floor(buffer.duration * rate));
    const samples = new Float32Array(length);
    const source = buffer.getChannelData(0);
    const ratio = buffer.sampleRate / rate;
    for (let i = 0; i < length; i += 1) {
      const pos = i * ratio;
      const index = Math.floor(pos);
      const frac = pos - index;
      samples[i] = (source[index] || 0) * (1 - frac) + (source[index + 1] || 0) * frac;
    }
    const wav = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(wav);
    writeWavString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeWavString(view, 8, 'WAVE');
    writeWavString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeWavString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i += 1) {
      const value = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, value < 0 ? value * 0x8000 : value * 0x7fff, true);
      offset += 2;
    }
    return new Blob([wav], { type: 'audio/wav' });
  } finally {
    ctx.close().catch(() => {});
  }
}

async function sendVoiceBlob(blob, duration, mime) {
  let output = blob;
  let outputMime = mime || blob.type || 'audio/webm';
  try {
    output = await blobToWav(blob);
    outputMime = 'audio/wav';
  } catch (error) {}
  const id = uid();
  const dataUrl = await blobToDataUrl(output);
  await putPhoto(id, dataUrl);
  if (!Array.isArray(state.messages)) state.messages = [];
  const message = {
    id,
    type: 'voice',
    audio: true,
    audioUrl: '',
    audioMime: outputMime,
    text: '',
    duration: Math.max(1, Math.round(duration)),
    replyTo: chatReplyTo || '',
    device: state.deviceId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  state.messages.push(message);
  save();
  renderChat(true);
  scheduleSync(200);
  notifyChat('Голосовое сообщение');
  clearChatReply();
  if (state.sync.enabled) {
    try {
      await uploadChatVoice(message, dataUrl);
    } catch (error) {}
  }
}

function setVoiceUI(show) {
  const node = $('#chat-recording');
  const button = $('#chat-voice-btn');
  if (button) button.textContent = show ? '⏹' : '🎤';
  if (!node) return;
  node.hidden = !show;
  if (show) $('#chat-rec-time').textContent = '0:00';
}

async function startVoice() {
  if (voiceRecorder || voiceStarting) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    toast('Голосовые не поддерживаются на этом устройстве');
    return;
  }
  voiceStarting = true;
  try {
    voiceCancel = false;
    voiceChunks = [];
    voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (voiceCancel) {
      voiceStream.getTracks().forEach((track) => track.stop());
      voiceStream = null;
      voiceStarting = false;
      return;
    }
    const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
    const mime = candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
    voiceRecorder = new MediaRecorder(voiceStream, mime ? { mimeType: mime } : undefined);
    voiceRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size) voiceChunks.push(event.data);
    };
    voiceRecorder.onstop = finishVoice;
    voiceRecorder.start();
    voiceStartedAt = Date.now();
    voiceStarting = false;
    setVoiceUI(true);
    playSound('tick');
    clearInterval(voiceTimer);
    voiceTimer = setInterval(() => {
      const seconds = Math.floor((Date.now() - voiceStartedAt) / 1000);
      const node = $('#chat-rec-time');
      if (node) node.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      if (seconds >= 30) stopVoice();
    }, 200);
  } catch (error) {
    if (voiceStream) voiceStream.getTracks().forEach((track) => track.stop());
    voiceStream = null;
    voiceRecorder = null;
    voiceStarting = false;
    setVoiceUI(false);
    const denied = error && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
    toast(denied ? 'Разреши доступ к микрофону в настройках' : 'Микрофон недоступен');
  }
}

function stopVoice() {
  if (!voiceRecorder || voiceRecorder.state === 'inactive') return;
  clearInterval(voiceTimer);
  try {
    voiceRecorder.stop();
  } catch (error) {}
}

function cancelVoice() {
  voiceCancel = true;
  stopVoice();
  clearInterval(voiceTimer);
  setVoiceUI(false);
  if (voiceStream) voiceStream.getTracks().forEach((track) => track.stop());
  voiceStream = null;
}

async function finishVoice() {
  const recorder = voiceRecorder;
  const duration = (Date.now() - voiceStartedAt) / 1000;
  const chunks = voiceChunks.slice();
  voiceRecorder = null;
  clearInterval(voiceTimer);
  setVoiceUI(false);
  if (voiceStream) voiceStream.getTracks().forEach((track) => track.stop());
  voiceStream = null;
  if (voiceCancel || duration < 0.4 || !chunks.length) return;
  const mime = (recorder && recorder.mimeType) || 'audio/webm';
  const blob = new Blob(chunks, { type: mime });
  if (blob.size < 700) return;
  try {
    await sendVoiceBlob(blob, duration, mime);
  } catch (error) {
    toast('Голосовое не отправилось');
  }
}

function sendTestPush() {
  if (!state.sync.enabled) {
    toast('Сначала подключи синхронизацию');
    return;
  }
  fetch(syncBase() + '/functions/v1/couple-push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: state.sync.key,
      Authorization: 'Bearer ' + state.sync.key,
    },
    body: JSON.stringify({ code: state.sync.code, name: myName(), kind: 'test' }),
  }).then((response) => {
    toast(response.ok ? 'Проверка отправлена' : 'Не получилось отправить');
  }).catch(() => toast('Не получилось отправить'));
}

function notifyQuestion(text) {
  if (!state.sync.enabled) return;
  fetch(syncBase() + '/functions/v1/couple-push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: state.sync.key,
      Authorization: 'Bearer ' + state.sync.key,
    },
    body: JSON.stringify({
      code: state.sync.code,
      from: state.deviceId,
      name: myName(),
      kind: 'question',
      text: String(text || '').slice(0, 120),
    }),
  }).catch(() => {});
}

function notifyReaction(emoji) {
  if (!state.sync.enabled) return;
  fetch(syncBase() + '/functions/v1/couple-push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: state.sync.key,
      Authorization: 'Bearer ' + state.sync.key,
    },
    body: JSON.stringify({
      code: state.sync.code,
      from: state.deviceId,
      name: myName(),
      kind: 'reaction',
      text: emoji,
    }),
  }).catch(() => {});
}

function toggleChatReaction(messageId, emoji) {
  const message = (state.messages || []).find((item) => item.id === messageId);
  if (!message) return;
  if (!message.reactions || typeof message.reactions !== 'object') message.reactions = {};
  const current = message.reactions[state.deviceId];
  const adding = current !== emoji;
  message.reactions[state.deviceId] = adding ? emoji : '';
  message.updatedAt = Date.now();
  save();
  renderChat(true);
  scheduleSync(200);
  playSound('pop');
  if (adding && message.device !== state.deviceId) notifyReaction(emoji);
}

function openChatEditSheet(message) {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Редактировать</h2>',
    '<p class="sheet-sub">Изменение увидят оба.</p>',
    '<form class="form">',
    '<label class="field"><span>Сообщение</span><textarea name="text" maxlength="500">', esc(message.text || ''), '</textarea></label>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="submit">Сохранить</button>',
    '<button class="btn btn-ghost" type="button" data-close>Отмена</button>',
    '</div></form>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = wrap.querySelector('textarea').value.trim();
    if (!text) {
      toast('Сообщение не может быть пустым');
      return;
    }
    const target = (state.messages || []).find((item) => item.id === message.id);
    if (!target) {
      closeSheet();
      return;
    }
    target.text = text.slice(0, 500);
    target.editedAt = Date.now();
    target.updatedAt = Date.now();
    save();
    closeSheet();
    renderChat(true);
    scheduleSync(200);
    toast('Сообщение изменено');
  });
}

function openChatDeleteConfirm(message) {
  confirmSheet({
    title: 'Удалить сообщение?',
    text: 'Оно исчезнет у обоих. Это нельзя отменить.',
    confirmLabel: 'Удалить',
    onConfirm: () => {
      const target = (state.messages || []).find((item) => item.id === message.id);
      if (target) {
        target.deleted = true;
        target.updatedAt = Date.now();
        if (target.videoUrl) removeRemoteMediaItem({ url: target.videoUrl }).catch(() => {});
        if (target.photoUrl) removeRemoteMediaItem({ url: target.photoUrl }).catch(() => {});
      }
      save();
      closeSheet();
      renderChat(true);
      scheduleSync(200);
      playSound('delete');
      toast('Сообщение удалено');
    },
  });
}

function openChatMessageActions(message) {
  const own = message.device === state.deviceId;
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Сообщение</h2>',
    '<p class="sheet-sub">', esc(chatPreview(message)), '</p>',
    '<div class="chat-react-row">',
    ['❤️', '🔥', '😂', '😍'].map((emoji) =>
      '<button type="button" data-act-react="' + emoji + '" aria-label="Реакция ' + emoji + '">' + emoji + '</button>'
    ).join(''),
    '</div>',
    '<div class="chat-edit-actions">',
    '<button class="btn btn-soft small" type="button" data-act="reply">Ответить</button>',
    '<button class="btn btn-soft small" type="button" data-act="pin">', message.pinned ? 'Открепить' : 'Закрепить', '</button>',
    '<button class="btn btn-soft small" type="button" data-act="share">Переслать</button>',
    own && (message.type === 'text' || !message.type) ? '<button class="btn btn-soft small" type="button" data-act="edit">Редактировать</button>' : '',
    own ? '<button class="btn btn-ghost small sheet-danger" type="button" data-act="delete">Удалить</button>' : '',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelectorAll('[data-act-react]').forEach((button) => {
    button.addEventListener('click', () => {
      toggleChatReaction(message.id, button.dataset.actReact);
      closeSheet();
    });
  });
  const replyButton = wrap.querySelector('[data-act="reply"]');
  if (replyButton) {
    replyButton.addEventListener('click', () => {
      closeSheet();
      setChatReply(message.id);
    });
  }
  const shareButton = wrap.querySelector('[data-act="share"]');
  if (shareButton) {
    shareButton.addEventListener('click', () => {
      closeSheet();
      shareChatMessage(message);
    });
  }
  const pinButton = wrap.querySelector('[data-act="pin"]');
  if (pinButton) {
    pinButton.addEventListener('click', () => {
      closeSheet();
      togglePin(message.id);
    });
  }
  const editButton = wrap.querySelector('[data-act="edit"]');
  if (editButton) {
    editButton.addEventListener('click', () => {
      closeSheet();
      openChatEditSheet(message);
    });
  }
  const deleteButton = wrap.querySelector('[data-act="delete"]');
  if (deleteButton) {
    deleteButton.addEventListener('click', () => {
      closeSheet();
      openChatDeleteConfirm(message);
    });
  }
}

async function loadCanvasImage(src) {
  if (!src) return null;
  let url = src;
  try {
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      const response = await fetch(src);
      if (!response.ok) return null;
      url = URL.createObjectURL(await response.blob());
    }
    return await new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = url;
    });
  } catch (error) {
    return null;
  }
}

async function memoryPhotoForCanvas(memory) {
  if (memory.photoEnc && memory.photoUrl) return decryptPhotoUrl(memory.photoUrl);
  if (memory.photoUrl) return memory.photoUrl;
  if (memory.photo) return getPhoto(memory.id);
  return '';
}

async function galleryPhotoForCanvas(item) {
  if (item.enc && item.url) return decryptPhotoUrl(item.url);
  if (item.url) return item.url;
  if (item.local) return getPhoto(item.id);
  return '';
}

async function openYearRecap() {
  toast('Собираем итоги года…');
  const year = new Date().getFullYear();
  const memories = state.memories
    .filter((memory) => !memory.deleted && memory.date && String(memory.date).slice(0, 4) === String(year))
    .sort(sortMemories);
  const sources = [];
  for (const memory of memories) {
    if (sources.length >= 6) break;
    if (!isLocked(memory) && (memory.photoUrl || memory.photo)) {
      sources.push(await memoryPhotoForCanvas(memory));
    }
    for (const item of memory.gallery || []) {
      if (sources.length >= 6) break;
      if (item.kind === 'photo' && (item.url || item.local)) sources.push(await galleryPhotoForCanvas(item));
    }
  }
  const images = [];
  for (const src of sources) {
    if (!src) continue;
    const image = await loadCanvasImage(src);
    if (image) images.push(image);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#D9435F';
  const accent2 = styles.getPropertyValue('--accent-2').trim() || '#F07A5A';
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(1, accent2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 26px -apple-system, Helvetica, sans-serif';
  ctx.fillText('Д В О Е · ИТОГИ ГОДА', 70, 100);
  ctx.fillStyle = '#fff';
  ctx.font = '600 120px Georgia, serif';
  ctx.fillText(String(year), 70, 245);
  ctx.font = '400 34px Georgia, serif';
  ctx.fillText(state.me + ' и ' + state.partner, 74, 305);

  const stats = [
    [memories.length, 'воспоминаний'],
    [images.length, 'фото'],
    [daysTogether(), 'дней вместе'],
  ];
  stats.forEach((entry, index) => {
    const x = 74 + index * 330;
    ctx.fillStyle = '#fff';
    ctx.font = '600 54px Georgia, serif';
    ctx.fillText(numberFmt.format(entry[0]), x, 390);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '400 20px -apple-system, Helvetica, sans-serif';
    ctx.fillText(entry[1], x, 420);
  });

  const cell = 296;
  const gap = 18;
  const startX = 74;
  const startY = 470;
  for (let index = 0; index < 6; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const x = startX + col * (cell + gap);
    const y = startY + row * (cell + gap + 34);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 24);
    ctx.clip();
    const image = images[index];
    if (image) {
      const scale = Math.max(cell / image.width, cell / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      ctx.drawImage(image, x + (cell - w) / 2, y + (cell - h) / 2, w, h);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, y, cell, cell);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '54px serif';
      ctx.fillText('♡', x + cell / 2 - 22, y + cell / 2 + 18);
    }
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '400 22px -apple-system, Helvetica, sans-serif';
  ctx.fillText('наша история · ' + year, 74, 1288);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
  if (!blob) {
    toast('Не получилось собрать коллаж');
    return;
  }
  const url = URL.createObjectURL(blob);
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Итоги года</h2>',
    '<p class="sheet-sub">', esc(String(year)), ' · ', plural(memories.length, ['воспоминание', 'воспоминания', 'воспоминаний']), '</p>',
    '<img class="year-preview" src="', url, '" alt="Итоги года">',
    '<div class="sheet-actions"><a class="btn btn-primary" href="', url, '" download="dvoje-', year, '.png">Скачать картинку</a>',
    '<button class="btn btn-ghost" type="button" data-close>Закрыть</button></div>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
}

async function forceAppUpdate() {
  if (!navigator.onLine) {
    toast('Нужен интернет для обновления');
    return;
  }
  toast('Обновляем приложение…');
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  } catch (error) {}
  try {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  } catch (error) {}
  window.location.reload();
}

let mediaViewerItems = [];
let mediaViewerIndex = 0;
let mediaTouchStart = null;

function chatMediaItems() {
  return (state.messages || []).filter((message) => message && !message.deleted && (message.type === 'photo' || message.type === 'video'));
}

function viewerVideoTag(message) {
  if (message.videoUrl) {
    return message.videoEnc
      ? '<video class="viewer-media" controls playsinline preload="metadata" data-enc-video="' + esc(message.videoUrl) + '" data-mime="' + esc(message.mime || 'video/mp4') + '"></video>'
      : '<video class="viewer-media" controls playsinline preload="metadata" src="' + esc(message.videoUrl) + '"></video>';
  }
  return '<video class="viewer-media" controls playsinline preload="metadata" data-local-video="' + esc(message.id) + '"></video>';
}

function renderMediaViewer() {
  const message = mediaViewerItems[mediaViewerIndex];
  if (!message) {
    closeMediaViewer();
    return;
  }
  const stage = $('#media-stage');
  stage.innerHTML = message.type === 'video' ? viewerVideoTag(message) : photoTag(message, 'viewer-media', true);
  hydratePhotos(stage);
  $('#media-counter').textContent = (mediaViewerIndex + 1) + ' / ' + mediaViewerItems.length;
  const caption = $('#media-caption');
  if (caption) caption.value = message.caption || '';
}

function openMediaViewer(messageId) {
  mediaViewerItems = chatMediaItems();
  mediaViewerIndex = Math.max(0, mediaViewerItems.findIndex((message) => message.id === messageId));
  if (!mediaViewerItems.length) return;
  $('#media-viewer').hidden = false;
  renderMediaViewer();
}

function closeMediaViewer() {
  $('#media-viewer').hidden = true;
  $('#media-stage').innerHTML = '';
}

function moveMedia(delta) {
  if (!mediaViewerItems.length) return;
  mediaViewerIndex = (mediaViewerIndex + delta + mediaViewerItems.length) % mediaViewerItems.length;
  renderMediaViewer();
}

async function mediaBlobForMessage(message) {
  if (!message) return null;
  if (message.type === 'photo') {
    if (message.photoEnc && message.photoUrl) {
      const url = await decryptMediaUrl(message.photoUrl, 'image/jpeg');
      return url ? fetch(url).then((response) => response.blob()) : null;
    }
    if (message.photoUrl) {
      const response = await fetch(message.photoUrl);
      return response.ok ? response.blob() : null;
    }
    const data = await getPhoto(message.id);
    return data ? fetch(data).then((response) => response.blob()) : null;
  }
  if (message.type === 'video') {
    if (message.videoEnc && message.videoUrl) {
      const url = await decryptMediaUrl(message.videoUrl, message.mime || 'video/mp4');
      return url ? fetch(url).then((response) => response.blob()) : null;
    }
    if (message.videoUrl) {
      const response = await fetch(message.videoUrl);
      return response.ok ? response.blob() : null;
    }
    const data = await getPhoto(message.id);
    return data ? fetch(data).then((response) => response.blob()) : null;
  }
  return null;
}

async function saveViewerMedia() {
  const message = mediaViewerItems[mediaViewerIndex];
  if (!message) return;
  try {
    const blob = await mediaBlobForMessage(message);
    if (!blob) {
      toast('Не удалось сохранить');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dvoje-' + message.id + (message.type === 'video' ? '.mp4' : '.jpg');
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Сохранено');
  } catch (error) {
    toast('Не удалось сохранить');
  }
}

function deleteViewerMedia() {
  const message = mediaViewerItems[mediaViewerIndex];
  if (!message) return;
  if (!window.confirm('Удалить это медиа?')) return;
  message.deleted = true;
  message.updatedAt = Date.now();
  if (message.videoUrl) removeRemoteMediaItem({ url: message.videoUrl }).catch(() => {});
  if (message.photoUrl) removeRemoteMediaItem({ url: message.photoUrl }).catch(() => {});
  save();
  renderChat();
  scheduleSync(200);
  closeMediaViewer();
}

function saveViewerCaption() {
  const message = mediaViewerItems[mediaViewerIndex];
  const input = $('#media-caption');
  if (!message || !input) return;
  const next = input.value.trim().slice(0, 120);
  if (next === (message.caption || '')) return;
  message.caption = next;
  message.updatedAt = Date.now();
  save();
  renderChat();
  scheduleSync(200);
  toast(next ? 'Подпись сохранена' : 'Подпись убрана');
}

function openChatMediaGallery() {
  const media = (state.messages || []).filter((message) => message && !message.deleted && (message.type === 'photo' || message.type === 'video'));
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Медиа в чате</h2>',
    '<p class="sheet-sub">Все фото и видео диалога.</p>',
    media.length
      ? '<div class="chat-gallery-grid">' + media.map((message) => {
          const inner = message.type === 'video'
            ? (message.videoUrl
              ? (message.videoEnc
                ? '<video controls playsinline preload="metadata" data-enc-video="' + esc(message.videoUrl) + '" data-mime="' + esc(message.mime || 'video/mp4') + '"></video>'
                : '<video controls playsinline preload="metadata" src="' + esc(message.videoUrl) + '"></video>')
              : '<video controls playsinline preload="metadata" data-local-video="' + esc(message.id) + '"></video>')
            : photoTag(message, '', false);
          return '<div class="chat-gallery-item" data-media-message="' + esc(message.id) + '">' + inner + '</div>';
        }).join('') + '</div>'
      : '<img class="empty-illustration" src="illustrations/empty-chat.svg" alt=""><p class="jar-empty">Пока нет фото и видео.</p>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  hydratePhotos(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelectorAll('[data-media-message]').forEach((item) => {
    item.addEventListener('click', () => openMediaViewer(item.dataset.mediaMessage));
  });
}

function openChatThemeSheet() {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Тема чата</h2>',
    '<p class="sheet-sub">Только на этом телефоне.</p>',
    '<div class="chat-theme-grid">',
    CHAT_THEMES.map((theme) => j(
      '<button class="chat-theme-card ', theme.className, state.chatTheme === theme.id ? ' is-active' : '', '" type="button" data-pick-theme="', theme.id, '">',
      '<b>', theme.name, '</b><small>', theme.desc, '</small>',
      '</button>'
    )).join(''),
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelectorAll('[data-pick-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      state.chatTheme = button.dataset.pickTheme;
      save();
      applyChatTheme();
      closeSheet();
      toast('Тема чата изменена');
    });
  });
}

function openMassageSheet() {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Колесо массажа</h2>',
    '<p class="sheet-sub">Стрелка покажет, кто делает массаж.</p>',
    '<div class="massage-wheel-stage">',
    '<span class="massage-pointer" aria-hidden="true"></span>',
    '<div class="massage-wheel" id="massage-wheel"></div>',
    '</div>',
    '<div class="massage-legend">',
    '<span><i class="legend-me"></i>Ты</span>',
    '<span><i class="legend-partner"></i>', esc(otherName() || 'Партнёр'), '</span>',
    '</div>',
    '<p class="massage-result" id="massage-result">Нажми «Крутить»</p>',
    '<button class="btn btn-primary" id="massage-spin" type="button">Крутить</button>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  const wheel = wrap.querySelector('#massage-wheel');
  const result = wrap.querySelector('#massage-result');
  const button = wrap.querySelector('#massage-spin');
  let angle = 0;
  let spinning = false;
  button.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    button.disabled = true;
    const winnerSelf = Math.random() < 0.5;
    // Pink half centre is at 90°, violet at 270°. Put the winner under the top arrow.
    const desired = (winnerSelf ? 270 : 90) + (Math.random() * 80 - 40);
    const current = ((angle % 360) + 360) % 360;
    const delta = ((desired - current) + 360) % 360;
    angle += 360 * 5 + delta;
    wheel.style.transform = 'rotate(' + angle + 'deg)';
    result.textContent = 'Крутится…';
    playSound('tick');
    setTimeout(() => {
      if (winnerSelf) {
        result.innerHTML = 'Массаж делаешь <b>ты</b> 💆';
      } else {
        result.innerHTML = 'Массаж делает <b>' + esc(otherName() || 'партнёр') + '</b> 💆';
      }
      button.disabled = false;
      spinning = false;
      button.textContent = 'Ещё раз';
      playSound('success');
    }, 3300);
  });
}

function renderAll() {
  renderChrome();
  renderHome();
  renderFeed();
  renderDates();
  renderUs();
  renderChat();
  renderChatBadge();
  renderPending();
  hydratePhotos();
}

/* ---------------- sheets ---------------- */

let lastFocused = null;

function closeSheet() {
  const root = $('#sheet-root');
  if (!root.innerHTML) return;
  root.innerHTML = '';
  document.body.style.overflow = '';
  if (lastFocused && lastFocused.focus) lastFocused.focus();
  lastFocused = null;
}

function showSheet(content) {
  closeSheet();
  lastFocused = document.activeElement;
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.innerHTML = '<div class="sheet-handle" aria-hidden="true"></div>';
  sheet.appendChild(content);
  $('#sheet-root').append(backdrop, sheet);
  document.body.style.overflow = 'hidden';
  backdrop.addEventListener('click', closeSheet);
  const focusable = sheet.querySelector('input, textarea, button');
  if (focusable && window.matchMedia('(pointer: fine)').matches) {
    setTimeout(() => focusable.focus(), 60);
  }
}

function confirmSheet(options) {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', esc(options.title), '</h2>',
    '<p class="sheet-sub">', esc(options.text), '</p>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary sheet-danger" type="button" data-confirm>', esc(options.confirmLabel || 'Удалить'), '</button>',
    '<button class="btn btn-ghost" type="button" data-cancel>', esc(options.cancelLabel || 'Отмена'), '</button>',
    '</div>'
  );
  wrap.querySelector('[data-confirm]').addEventListener('click', () => options.onConfirm());
  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);
  showSheet(wrap);
}

function openMemorySheet(memory) {
  const editing = Boolean(memory);
  const draft = {
    mood: memory && memory.mood ? memory.mood : DEFAULT_MOOD,
    photoData: null,
    photoKept: Boolean(memory && (memory.photo || memory.photoUrl)),
    gallery: (memory && memory.gallery ? memory.gallery : []).map((item) => ({ ...item })),
  };

  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', editing ? 'Редактировать' : 'Новое воспоминание', '</h2>',
    '<p class="sheet-sub">',
    editing ? 'Поправьте детали, если что-то забылось.' : 'Место, день или просто момент, который хочется сохранить.',
    '</p>',
    '<form class="form" novalidate>',
    '<label class="field"><span>Дата</span>',
    '<input name="date" type="date" required value="', memory ? esc(memory.date) : iso(), '" max="', iso(), '"></label>',
    '<label class="field"><span>Заголовок</span>',
    '<input name="title" maxlength="80" required placeholder="Например, первый закат вместе" value="',
    memory ? esc(memory.title) : '', '"></label>',
    '<label class="field"><span>Что запомнилось</span>',
    '<textarea name="text" maxlength="1200" placeholder="Пара строк для памяти...">',
    memory ? esc(memory.text) : '', '</textarea></label>',
    '<label class="field"><span>Песня (необязательно)</span>',
    '<input name="music" maxlength="120" placeholder="Название или ссылка" value="', memory ? esc(memory.music || '') : '', '"></label>',
    '<label class="field"><span>Альбом (необязательно)</span>',
    '<input name="album" maxlength="40" placeholder="Например, Лето 2026" value="', memory ? esc(memory.album || '') : '', '"></label>',
    '<label class="field"><span>Теги (через запятую)</span>',
    '<input name="tags" maxlength="160" placeholder="море, закат, поездка" value="', memory && Array.isArray(memory.tags) ? esc(memory.tags.join(', ')) : '', '"></label>',
    '<label class="field"><span>Капсула времени (необязательно)</span>',
    '<input name="openAt" type="date" value="', memory && memory.openAt ? esc(memory.openAt) : '', '"></label>',
    '<p class="micro">Если выбрать дату в будущем, воспоминание будет закрыто до неё.</p>',
    '<div class="field"><span>Настроение</span><div class="mood-row" data-moods>',
    MOODS.map((mood) =>
      j(
        '<button class="mood ', mood === draft.mood ? 'is-active' : '', '" type="button" data-mood="', mood,
        '" aria-label="Настроение ', mood, '" aria-pressed="', String(mood === draft.mood), '">', mood, '</button>'
      )
    ),
    '</div></div>',
    '<div class="field"><span>Фото</span><div data-photo-area></div></div>',
    '<label class="field"><span>Подпись к фото</span>',
    '<input name="photoCaption" maxlength="120" placeholder="Например, тот самый закат" value="', memory ? esc(memory.photoCaption || '') : '', '"></label>',
    '<div class="field"><span>Ещё фото и видео</span><div data-gallery-area></div>',
    '<button class="photo-pick small" type="button" data-gallery-add><span>＋ Добавить фото или видео</span></button>',
    '</div>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="submit">Сохранить</button>',
    '<button class="btn btn-ghost" type="button" data-cancel>Отмена</button>',
    '</div></form>'
  );

  const form = wrap.querySelector('form');
  const photoArea = wrap.querySelector('[data-photo-area]');
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.hidden = true;
  wrap.appendChild(fileInput);

  function renderPhotoArea() {
    if (draft.photoData) {
      photoArea.innerHTML = j(
        '<div class="photo-preview">',
        '<img src="', draft.photoData, '" alt="Выбранное фото">',
        '<button class="photo-remove" type="button" data-remove-photo aria-label="Убрать фото">✕</button>',
        '</div>'
      );
      bindRemove();
    } else if (draft.photoKept && memory) {
      photoArea.innerHTML = j(
        '<div class="photo-preview">',
        memory.photoEnc
          ? photoTag(memory, '', false)
          : memory.photoUrl
            ? '<img src="' + esc(memory.photoUrl) + '" alt="Фото воспоминания">'
            : '<img data-photo="' + esc(memory.id) + '" alt="Фото воспоминания">',
        '<button class="photo-remove" type="button" data-remove-photo aria-label="Убрать фото">✕</button>',
        '</div>'
      );
      hydratePhotos(photoArea);
      bindRemove();
    } else {
      photoArea.innerHTML = j(
        '<button class="photo-pick" type="button" data-pick>',
        '<span class="big" aria-hidden="true">🖼️</span>',
        '<span>Добавить фото</span>',
        '</button>'
      );
      photoArea.querySelector('[data-pick]').addEventListener('click', () => fileInput.click());
    }
  }

  function bindRemove() {
    const button = photoArea.querySelector('[data-remove-photo]');
    if (!button) return;
    button.addEventListener('click', () => {
      draft.photoData = null;
      draft.photoKept = false;
      fileInput.value = '';
      renderPhotoArea();
    });
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    toast('Готовим фото…');
    try {
      draft.photoData = await compressImage(file);
      draft.photoKept = false;
      renderPhotoArea();
    } catch (error) {
      toast('Не получилось открыть фото');
    }
  });

  const galleryArea = wrap.querySelector('[data-gallery-area]');
  const galleryInput = document.createElement('input');
  galleryInput.type = 'file';
  galleryInput.accept = 'image/*,video/*';
  galleryInput.multiple = true;
  galleryInput.hidden = true;
  wrap.appendChild(galleryInput);

  function renderGalleryArea() {
    if (!draft.gallery.length) {
      galleryArea.innerHTML = '<p class="micro">Можно добавить несколько фото — у каждого будет своя подпись.</p>';
      return;
    }
    galleryArea.innerHTML = '<div class="gallery-edit">' + draft.gallery.map((item) => j(
      '<div class="gallery-edit-item" data-gallery-item="', esc(item.id), '">',
      '<div class="gallery-edit-photo">', item.preview
        ? (item.kind === 'video' ? '<video src="' + item.preview + '" controls playsinline></video>' : '<img src="' + item.preview + '" alt="">')
        : galleryPhotoTag(item, '', false), '</div>',
      '<input maxlength="120" data-gallery-caption="', esc(item.id), '" placeholder="Подпись" value="', esc(item.caption || ''), '">',
      '<button type="button" class="photo-remove" data-gallery-remove="', esc(item.id), '" aria-label="Убрать">✕</button>',
      '</div>'
    )).join('') + '</div>';
    hydratePhotos(galleryArea);
    galleryArea.querySelectorAll('[data-gallery-caption]').forEach((input) => {
      input.addEventListener('input', () => {
        const item = draft.gallery.find((entry) => entry.id === input.dataset.galleryCaption);
        if (item) item.caption = input.value.slice(0, 120);
      });
    });
    galleryArea.querySelectorAll('[data-gallery-remove]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = draft.gallery.find((entry) => entry.id === button.dataset.galleryRemove);
        if (item) {
          if (item.local) delPhoto(item.id);
          draft.gallery = draft.gallery.filter((entry) => entry.id !== item.id);
          renderGalleryArea();
        }
      });
    });
  }

  galleryArea.addEventListener('click', (event) => {
    if (event.target.closest('[data-gallery-add]')) galleryInput.click();
  });
  wrap.querySelector('[data-gallery-add]').addEventListener('click', () => galleryInput.click());
  galleryInput.addEventListener('change', async () => {
    const files = Array.from(galleryInput.files || []);
    galleryInput.value = '';
    for (const file of files) {
      if (draft.gallery.length >= 6) {
        toast('Максимум 6 дополнительных фото');
        break;
      }
      if (!file.type || (!file.type.startsWith('image/') && !file.type.startsWith('video/'))) continue;
      try {
        const id = uid();
        const isVideo = file.type.startsWith('video/');
        if (isVideo && file.size > 40 * 1024 * 1024) {
          toast('Видео слишком большое (макс. 40 МБ)');
          continue;
        }
        const data = isVideo ? await blobToDataUrl(file) : await compressImage(file, 1400, 0.82);
        let duration = 0;
        if (isVideo) {
          duration = await new Promise((resolve) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => resolve(video.duration || 0);
            video.onerror = () => resolve(0);
            video.src = data;
          });
          if (duration > 60) {
            toast('Видео длиннее 60 секунд');
            continue;
          }
        }
        await putPhoto(id, data);
        draft.gallery.push({
          id,
          kind: isVideo ? 'video' : 'photo',
          url: '',
          thumb: '',
          enc: false,
          local: true,
          caption: '',
          mime: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
          duration: Math.round(duration),
          preview: data,
          updatedAt: Date.now(),
        });
      } catch (error) {}
    }
    renderGalleryArea();
  });

  renderGalleryArea();

  wrap.querySelector('[data-moods]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-mood]');
    if (!button) return;
    draft.mood = button.dataset.mood;
    $$('[data-mood]', wrap).forEach((node) => {
      const active = node.dataset.mood === draft.mood;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-pressed', String(active));
    });
  });

  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const date = String(data.get('date') || '').trim();
    const text = String(data.get('text') || '').trim();
    const openAt = String(data.get('openAt') || '').trim();
    if (!title) {
      toast('Добавьте заголовок');
      form.querySelector('[name="title"]').focus();
      return;
    }
    if (!date) {
      toast('Выберите дату');
      return;
    }

    const id = memory ? memory.id : uid();
    let hasPhoto = Boolean(draft.photoData) || draft.photoKept;
    if (!hasPhoto && memory && memory.photoUrl) await removeRemotePhoto(memory);
    if (draft.photoData) {
      try {
        await putPhoto(id, draft.photoData);
      } catch (error) {
        toast('Фото не сохранилось');
        hasPhoto = false;
      }
    } else if (!hasPhoto) {
      await delPhoto(id);
    }

    const next = {
      id,
      date,
      title,
      text,
      music: String(data.get('music') || '').trim().slice(0, 120),
      album: String(data.get('album') || '').trim().slice(0, 40),
      tags: String(data.get('tags') || '').split(',').map((tag) => tag.trim().slice(0, 24)).filter(Boolean).slice(0, 8),
      photoCaption: String(data.get('photoCaption') || '').trim().slice(0, 120),
      gallery: draft.gallery.map((item) => {
        const { preview, ...rest } = item;
        return { ...rest, updatedAt: Number(rest.updatedAt) || Date.now() };
      }),
      mood: draft.mood,
      photo: hasPhoto,
      photoUrl: hasPhoto ? (draft.photoData ? '' : (memory && memory.photoUrl) || '') : '',
      photoEnc: hasPhoto && !draft.photoData ? Boolean(memory && memory.photoEnc) : false,
      thumbUrl: hasPhoto && !draft.photoData ? (memory && memory.thumbUrl) || '' : '',
      openAt: openAt && openAt > iso() ? openAt : '',
      reactions: memory && memory.reactions ? memory.reactions : {},
      createdAt: memory ? memory.createdAt : Date.now(),
      updatedAt: Date.now(),
    };

    if (editing) state.memories = state.memories.map((item) => (item.id === id ? next : item));
    else state.memories.push(next);

    save();
    closeSheet();
    renderAll();
    playSound('success');
    toast(editing ? 'Воспоминание обновлено' : 'Сохранено в вашу историю');
    if (hasPhoto && state.sync.enabled) {
      uploadPendingPhotos()
        .then((changed) => { if (changed) save(); })
        .catch(() => {});
    }
  });

  renderPhotoArea();
  showSheet(wrap);
}

function openLockedDetail(memory) {
  const days = Math.max(0, daysBetween(startOfDay(new Date()), parseISO(memory.openAt)));
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Капсула времени</h2>',
    '<p class="sheet-sub">Это воспоминание откроется ', formatFull(parseISO(memory.openAt)), '. Осталось ',
    plural(days, ['день', 'дня', 'дней']), '.</p>',
    '<div class="memory-lock"><span class="lock-emoji" aria-hidden="true">🔒</span>',
    '<span><b>Пока закрыто</b><small>Терпение — и будет сюрприз.</small></span></div>',
    '<div class="sheet-actions">',
    '<button class="btn btn-ghost sheet-danger" type="button" data-delete>Удалить</button>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('[data-delete]').addEventListener('click', () => {
    confirmSheet({
      title: 'Удалить капсулу?',
      text: 'Она исчезнет навсегда и не откроется.',
      confirmLabel: 'Удалить',
      onConfirm: async () => {
        const target = state.memories.find((item) => item.id === memory.id);
        if (target) {
          target.deleted = true;
          target.updatedAt = Date.now();
          for (const item of target.gallery || []) removeRemoteMediaItem(item).catch(() => {});
        }
        save();
        await removeRemotePhoto(memory);
        await delPhoto(memory.id);
        closeSheet();
        renderAll();
        playSound('delete');
        toast('Капсула удалена');
      },
    });
  });
  showSheet(wrap);
}

function musicMarkup(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const href = /^https?:\/\//i.test(text)
    ? text
    : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(text);
  return '<a class="memory-music" href="' + esc(href) + '" target="_blank" rel="noopener">🎵 ' + esc(text) + '</a>';
}

function openMemoryDetail(memory) {
  if (isLocked(memory)) {
    openLockedDetail(memory);
    return;
  }
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', esc(memory.title), '</h2>',
    '<p class="detail-date">', formatMemoryDate(memory.date), memory.mood ? ' · ' + memory.mood : '', '</p>',
    photoTag(memory, 'detail-photo', true),
    memory.photoCaption ? '<p class="photo-caption">' + esc(memory.photoCaption) + '</p>' : '',
    memory.text ? '<p class="detail-text">' + esc(memory.text) + '</p>' : '',
    (memory.gallery || []).length
      ? '<div class="memory-gallery">' + memory.gallery.map((item) => j(
          '<figure class="gallery-card">',
          galleryPhotoTag(item, 'gallery-photo', true),
          item.caption ? '<figcaption>' + esc(item.caption) + '</figcaption>' : '',
          '</figure>'
        )).join('') + '</div>'
      : '',
    musicMarkup(memory.music),
    (memory.tags || []).length ? '<div class="memory-tags">' + memory.tags.map((tag) => '<span>#' + esc(tag) + '</span>').join('') + '</div>' : '',
    '<div class="reactions" data-reaction-box>', reactionButtonsMarkup(memory), '</div>',
    '<div class="sheet-actions">',
    '<button class="btn btn-soft" type="button" data-fav>', memory.favorite ? '★ В избранном' : '☆ В избранное', '</button>',
    '<button class="btn btn-primary" type="button" data-edit>Редактировать</button>',
    '<button class="btn btn-ghost sheet-danger" type="button" data-delete>Удалить</button>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  hydratePhotos(wrap);
  const reactionBox = wrap.querySelector('[data-reaction-box]');
  if (reactionBox) {
    reactionBox.addEventListener('click', (event) => {
      const button = event.target.closest('[data-react]');
      if (!button) return;
      const target = state.memories.find((item) => item.id === memory.id);
      if (!target) return;
      if (!target.reactions) target.reactions = {};
      const emoji = button.dataset.react;
      target.reactions[state.deviceId] = target.reactions[state.deviceId] === emoji ? '' : emoji;
      target.updatedAt = Date.now();
      save();
      playSound('pop');
      reactionBox.innerHTML = reactionButtonsMarkup(target);
      renderFeed();
      renderHome();
    });
  }
  const favButton = wrap.querySelector('[data-fav]');
  if (favButton) {
    favButton.addEventListener('click', () => {
      const target = state.memories.find((item) => item.id === memory.id);
      if (!target) return;
      target.favorite = !target.favorite;
      target.updatedAt = Date.now();
      save();
      closeSheet();
      renderAll();
      toast(target.favorite ? 'Добавлено в избранное' : 'Убрано из избранного');
    });
  }
  wrap.querySelector('[data-edit]').addEventListener('click', () => openMemorySheet(memory));
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('[data-delete]').addEventListener('click', () => {
    confirmSheet({
      title: 'Удалить воспоминание?',
      text: 'Оно исчезнет из ленты вместе с фото. Это нельзя отменить.',
      confirmLabel: 'Удалить',
      onConfirm: async () => {
        const target = state.memories.find((item) => item.id === memory.id);
        if (target) {
          target.deleted = true;
          target.updatedAt = Date.now();
        }
        save();
        await removeRemotePhoto(memory);
        await delPhoto(memory.id);
        closeSheet();
        renderAll();
        playSound('delete');
        toast('Воспоминание удалено');
      },
    });
  });
  showSheet(wrap);
}

function icsEscape(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function icsDate(date) {
  return String(date.getFullYear()) + pad(date.getMonth() + 1) + pad(date.getDate());
}

let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function openPlanSheet(defaultDate) {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Новый план</h2>',
    '<p class="sheet-sub">Можно поставить дату — придёт напоминание.</p>',
    '<form class="form">',
    '<label class="field"><span>План</span><input name="text" maxlength="80" placeholder="Например, поездка в горы" required></label>',
    '<label class="field"><span>Дата (необязательно)</span><input name="date" type="date" value="', esc(defaultDate || ''), '"></label>',
    '<div class="sheet-actions"><button class="btn btn-primary" type="submit">Сохранить</button><button class="btn btn-ghost" type="button" data-close>Отмена</button></div>',
    '</form>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const text = String(data.get('text') || '').trim();
    if (!text) return;
    state.plans.push({
      id: uid(),
      text: text.slice(0, 80),
      date: String(data.get('date') || '').trim(),
      done: false,
      updatedAt: Date.now(),
    });
    save();
    closeSheet();
    renderDates();
    toast('План добавлен');
  });
}

function openCalendarDay(date) {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', esc(formatFull(parseISO(date))), '</h2>',
    '<p class="sheet-sub">Что добавить на этот день?</p>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="button" data-day-date>Дату</button>',
    '<button class="btn btn-soft" type="button" data-day-plan>План</button>',
    '</div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('[data-day-date]').addEventListener('click', () => {
    closeSheet();
    openDateSheet(null, date);
  });
  wrap.querySelector('[data-day-plan]').addEventListener('click', () => {
    closeSheet();
    openPlanSheet(date);
  });
}

function renderMonthCalendar() {
  const title = $('#month-title');
  const grid = $('#month-grid');
  if (!title || !grid) return;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  title.textContent = calendarMonth.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
  const events = {};
  const add = (date, titleValue, kind) => {
    const key = iso(date);
    if (!events[key]) events[key] = [];
    events[key].push({ title: titleValue, kind });
  };
  for (const item of state.dates || []) {
    if (!item || item.deleted) continue;
    const base = parseISO(item.date);
    if (item.yearly) {
      if (year >= base.getFullYear()) add(new Date(year, base.getMonth(), base.getDate()), item.title, 'date');
    } else if (base.getFullYear() === year && base.getMonth() === month) {
      add(base, item.title, 'date');
    }
  }
  for (const plan of state.plans || []) {
    if (!plan || plan.deleted || !plan.date) continue;
    const date = parseISO(plan.date);
    if (date.getFullYear() === year && date.getMonth() === month) add(date, plan.text, 'plan');
  }
  const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  let html = weekdays.map((day) => '<div class="month-dow">' + day + '</div>').join('');
  for (let i = 0; i < offset; i += 1) html += '<div class="month-day empty"></div>';
  const todayKey = iso();
  for (let day = 1; day <= total; day += 1) {
    const date = new Date(year, month, day);
    const key = iso(date);
    const dayEvents = events[key] || [];
    html += '<button type="button" class="month-day ' + (dayEvents.length ? 'has-events ' : '') + (key === todayKey ? 'today' : '') + '" data-calendar-day="' + key + '">' +
      '<b>' + day + '</b>' +
      dayEvents.slice(0, 2).map((event) => '<span class="month-event">' + (event.kind === 'plan' ? '• ' : '') + esc(event.title) + '</span>').join('') +
      '</button>';
  }
  grid.innerHTML = html;
}

function downloadCalendar() {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Dvoje//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const addEvent = (uidValue, date, summary, yearly) => {
    const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    lines.push('BEGIN:VEVENT');
    lines.push('UID:' + uidValue + '@dvoje');
    lines.push('DTSTAMP:' + stamp);
    lines.push('DTSTART;VALUE=DATE:' + icsDate(date));
    lines.push('DTEND;VALUE=DATE:' + icsDate(end));
    if (yearly) lines.push('RRULE:FREQ=YEARLY');
    lines.push('SUMMARY:' + icsEscape(summary));
    lines.push('END:VEVENT');
  };
  const anniversary = anniversaryNext();
  if (anniversary) {
    addEvent('anniversary-' + state.start, anniversary.date, 'Годовщина: ' + plural(anniversary.years, ['год', 'года', 'лет']), true);
  }
  for (const item of upcomingDates()) {
    addEvent('date-' + item.id, item.date, item.title, Boolean(item.yearly));
  }
  for (const plan of state.plans || []) {
    if (!plan || plan.deleted || plan.done || !plan.date) continue;
    addEvent('plan-' + plan.id, parseISO(plan.date), 'План: ' + plan.text, false);
  }
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dvoje-dates.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Файл с датами готов — откройте его в Календаре');
}

async function printBook() {
  const existing = $('#print-book');
  if (existing) existing.remove();
  const book = document.createElement('div');
  book.id = 'print-book';
  const memories = state.memories.filter((memory) => !memory.deleted).sort(sortMemories);
  const parts = [
    '<section class="print-page print-cover">',
    '<p class="print-date">Наша история</p>',
    '<h1>', esc(state.me), ' и ', esc(state.partner), '</h1>',
    '<p>', state.start ? 'вместе с ' + formatFull(parseISO(state.start)) + ' · ' + plural(daysTogether(), ['день', 'дня', 'дней']) : '', '</p>',
    '<p>', plural(memories.length, ['воспоминание', 'воспоминания', 'воспоминаний']), '</p>',
    '</section>',
  ];
  for (const memory of memories) {
    parts.push('<section class="print-page">');
    if (isLocked(memory)) {
      parts.push('<p class="print-date">Капсула времени</p>');
      parts.push('<h2 class="print-title">Закрыто до ', esc(formatFull(parseISO(memory.openAt))), '</h2>');
      parts.push('<div class="print-lock">Это воспоминание откроется позже.</div>');
      parts.push('</section>');
      continue;
    }
    parts.push('<p class="print-date">', esc(formatFull(parseISO(memory.date))), memory.mood ? ' · ' + esc(memory.mood) : '', '</p>');
    parts.push('<h2 class="print-title">', esc(memory.title), '</h2>');
    {
      let src = memory.photoUrl || '';
      if (memory.photoEnc && memory.photoUrl) src = await decryptPhotoUrl(memory.photoUrl);
      if (!src && memory.photo) {
        const data = await getPhoto(memory.id);
        if (data) src = data;
      }
      if (src) parts.push('<img class="print-photo" src="', esc(src), '" alt="">');
      if (memory.photoCaption) parts.push('<p class="print-caption">', esc(memory.photoCaption), '</p>');
      for (const item of memory.gallery || []) {
        if (!item || item.kind !== 'photo') continue;
        let gallerySrc = item.enc && item.url ? await decryptPhotoUrl(item.url) : item.url || '';
        if (!gallerySrc && item.local) gallerySrc = (await getPhoto(item.id)) || '';
        if (gallerySrc) parts.push('<img class="print-photo" src="', esc(gallerySrc), '" alt="">');
        if (item.caption) parts.push('<p class="print-caption">', esc(item.caption), '</p>');
      }
      if (memory.text) parts.push('<p class="print-text">', esc(memory.text), '</p>');
    }
    parts.push('</section>');
  }
  book.innerHTML = parts.join('');
  document.body.appendChild(book);
  await new Promise((resolve) => {
    const images = Array.from(book.querySelectorAll('img'));
    let pending = images.length;
    if (!pending) {
      setTimeout(resolve, 200);
      return;
    }
    const done = () => {
      pending -= 1;
      if (pending <= 0) resolve();
    };
    images.forEach((img) => {
      if (img.complete) done();
      else {
        img.onload = done;
        img.onerror = done;
      }
    });
    setTimeout(resolve, 2500);
  });
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    book.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  try {
    window.print();
  } catch (error) {
    cleanup();
    toast('Не удалось открыть печать');
    return;
  }
  setTimeout(cleanup, 20000);
  toast('В окне печати выберите «Сохранить в PDF»');
}

function openDateSheet(item, defaultDate) {
  const editing = Boolean(item);
  const draft = { emoji: item && item.emoji ? item.emoji : DATE_EMOJI[0] };

  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>', editing ? 'Изменить дату' : 'Новая дата', '</h2>',
    '<p class="sheet-sub">День рождения, поездка, годовщина — всё, что хочется не пропустить.</p>',
    '<form class="form" novalidate>',
    '<div class="field"><span>Значок</span><div class="mood-row" data-emoji>',
    DATE_EMOJI.map((emoji) =>
      j(
        '<button class="mood ', emoji === draft.emoji ? 'is-active' : '', '" type="button" data-pick-emoji="', emoji,
        '" aria-pressed="', String(emoji === draft.emoji), '">', emoji, '</button>'
      )
    ),
    '</div></div>',
    '<label class="field"><span>Название</span>',
    '<input name="title" maxlength="60" required placeholder="Например, годовщина" value="',
    item ? esc(item.title) : '', '"></label>',
    '<label class="field"><span>Дата</span>',
    '<input name="date" type="date" required value="', item ? esc(item.date) : esc(defaultDate || iso()), '"></label>',
    '<label class="switch"><span>Повторять каждый год</span>',
    '<input type="checkbox" name="yearly" ', !item || item.yearly ? 'checked' : '', '></label>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="submit">Сохранить</button>',
    '<button class="btn btn-ghost" type="button" data-cancel>Отмена</button>',
    '</div>',
    editing ? '<button class="danger-link" type="button" data-delete-date>Удалить дату</button>' : '',
    '</form>'
  );

  const form = wrap.querySelector('form');
  wrap.querySelector('[data-emoji]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-pick-emoji]');
    if (!button) return;
    draft.emoji = button.dataset.pickEmoji;
    $$('[data-pick-emoji]', wrap).forEach((node) => {
      const active = node.dataset.pickEmoji === draft.emoji;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-pressed', String(active));
    });
  });
  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);

  const deleteButton = wrap.querySelector('[data-delete-date]');
  if (deleteButton) {
    deleteButton.addEventListener('click', () => {
      confirmSheet({
        title: 'Удалить дату?',
        text: 'Она пропадёт из списка и с главного экрана.',
        confirmLabel: 'Удалить',
        onConfirm: () => {
          const target = state.dates.find((entry) => entry.id === item.id);
          if (target) {
            target.deleted = true;
            target.updatedAt = Date.now();
          }
          save();
          closeSheet();
          renderAll();
          toast('Дата удалена');
        },
      });
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const date = String(data.get('date') || '').trim();
    if (!title) {
      toast('Добавьте название');
      return;
    }
    if (!date) {
      toast('Выберите дату');
      return;
    }
    const next = {
      id: item ? item.id : uid(),
      title,
      date,
      emoji: draft.emoji,
      yearly: data.get('yearly') === 'on',
      updatedAt: Date.now(),
    };
    if (editing) state.dates = state.dates.map((entry) => (entry.id === next.id ? next : entry));
    else state.dates.push(next);
    save();
    closeSheet();
    renderAll();
    toast(editing ? 'Дата обновлена' : 'Дата добавлена');
  });

  showSheet(wrap);
}

function openAnniversarySheet() {
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Когда вы начали встречаться</h2>',
    '<p class="sheet-sub">От этой даты считаются дни вместе и годовщины.</p>',
    '<form class="form">',
    '<label class="field"><span>Дата начала</span>',
    '<input name="start" type="date" required value="', state.start ? esc(state.start) : iso(), '" max="', iso(), '"></label>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="submit">Сохранить</button>',
    '<button class="btn btn-ghost" type="button" data-cancel>Отмена</button>',
    '</div></form>'
  );
  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);
  wrap.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const value = new FormData(event.target).get('start');
    if (!value || value > iso()) {
      toast('Дата не может быть в будущем');
      return;
    }
    state.start = value;
    save();
    closeSheet();
    renderAll();
    toast('Дата начала обновлена');
  });
  showSheet(wrap);
}

/* ---------------- counters ---------------- */

function bumpCounter(key, button) {
  const config = COUNTERS[key];
  if (!config) return;
  if (!state.counters[state.deviceId]) state.counters[state.deviceId] = { hug: 0, kiss: 0, love: 0 };
  state.counters[state.deviceId][key] = (state.counters[state.deviceId][key] || 0) + 1;
  const total = counterTotal(key);
  save();
  playSound(key === 'love' ? 'love' : 'tap');
  const value = $('[data-count="' + key + '"]');
  if (value) value.textContent = numberFmt.format(total);

  for (let i = 0; i < 4; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.textContent = i % 2 === 0 ? config.emoji : '♥';
    particle.style.setProperty('--dx', Math.round(Math.random() * 44 - 22) + 'px');
    particle.style.animationDelay = i * 45 + 'ms';
    particle.style.left = 35 + Math.random() * 30 + '%';
    button.appendChild(particle);
    setTimeout(() => particle.remove(), 1100);
  }

  if (total % 10 === 0) {
    toast(numberFmt.format(total) + ' ' + config.label + ' — это много тепла');
  }
  if (navigator.vibrate) navigator.vibrate(8);
}

/* ---------------- old photo migration ---------------- */

function oldPlaintextPhotoItems() {
  const items = [];
  for (const memory of state.memories || []) {
    if (!memory || memory.deleted || !memory.photoUrl || memory.photoEnc) continue;
    if (String(memory.photoUrl).endsWith('.enc')) continue;
    items.push({ item: memory, kind: 'memory' });
  }
  for (const message of state.messages || []) {
    if (!message || message.deleted || message.type !== 'photo' || !message.photoUrl || message.photoEnc) continue;
    if (String(message.photoUrl).endsWith('.enc')) continue;
    items.push({ item: message, kind: 'message' });
  }
  return items;
}

async function migrateOldPhotos() {
  if (!state.sync.enabled) {
    toast('Сначала подключите синхронизацию');
    return;
  }
  const old = oldPlaintextPhotoItems();
  if (!old.length) {
    toast('Старых незашифрованных фото нет');
    return;
  }
  confirmSheet({
    title: 'Зашифровать старые фото?',
    text: 'Будет зашифровано ' + old.length + ' фото. Старые открытые файлы удалятся после успешной загрузки. Это может занять минуту.',
    confirmLabel: 'Зашифровать',
    onConfirm: async () => {
      closeSheet();
      let done = 0;
      let failed = 0;
      for (let index = 0; index < old.length; index += 1) {
        const entry = old[index];
        const item = entry.item;
        try {
          let data = await getPhoto(item.id);
          if (!data) {
            const response = await fetch(item.photoUrl);
            if (!response.ok) throw new Error('download ' + response.status);
            data = await blobToDataUrl(await response.blob());
            await putPhoto(item.id, data);
          }
          const oldUrl = item.photoUrl;
          const oldThumb = item.thumbUrl || '';
          await uploadPhoto(item);
          if (!item.photoEnc) throw new Error('upload failed');
          item.photo = true;
          item.updatedAt = Date.now();
          if (oldUrl) removeRemoteMediaItem({ url: oldUrl }).catch(() => {});
          if (oldThumb) removeRemoteMediaItem({ url: oldThumb }).catch(() => {});
          done += 1;
          toast('Шифруем ' + (index + 1) + ' из ' + old.length);
          saveQuiet();
        } catch (error) {
          failed += 1;
        }
      }
      save();
      renderAll();
      scheduleSync(200);
      toast(failed ? 'Готово: ' + done + ', не удалось: ' + failed : 'Готово: ' + done + ' фото зашифрованы');
    },
  });
}

/* ---------------- export / import / share ---------------- */

async function getAllPhotosMap() {
  const db = await openDB();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('photos', 'readonly');
      const store = tx.objectStore('photos');
      const keys = store.getAllKeys();
      const values = store.getAll();
      tx.oncomplete = () => {
        const out = {};
        for (let index = 0; index < (keys.result || []).length; index += 1) out[keys.result[index]] = values.result[index];
        resolve(out);
      };
      tx.onerror = () => resolve({});
    } catch (error) {
      resolve({});
    }
  });
}

async function clearAllPhotos() {
  photoCache.clear();
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch (error) {}
}

async function deriveBackupKey(password, salt, iterations) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function exportData() {
  const password = window.prompt('Пароль для зашифрованной копии (минимум 6 символов)');
  if (!password) return;
  if (password.length < 6) {
    toast('Пароль слишком короткий');
    return;
  }
  try {
    toast('Собираем копию…');
    const media = await getAllPhotosMap();
    const backup = { app: 'dvoje', backup: 2, createdAt: new Date().toISOString(), state, media };
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveBackupKey(password, salt, 150000);
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(backup)));
    const envelope = {
      app: 'dvoje',
      backup: 2,
      enc: 1,
      kdf: 'PBKDF2-SHA256',
      iterations: 150000,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ct: bytesToBase64(new Uint8Array(cipher)),
    };
    const blob = new Blob([JSON.stringify(envelope)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dvoje-backup-' + iso() + '.dvoje';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Зашифрованная копия сохранена');
  } catch (error) {
    toast('Не получилось собрать копию');
  }
}

async function importData(file) {
  try {
    const text = await file.text();
    const payload = JSON.parse(text);
    let backup;
    if (payload && payload.app === 'dvoje' && payload.backup === 2 && payload.enc === 1) {
      const password = window.prompt('Пароль от зашифрованной копии');
      if (!password) return;
      try {
        const iterations = Number(payload.iterations) || 150000;
        const key = await deriveBackupKey(password, base64ToBytes(payload.salt), iterations);
        const plain = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: base64ToBytes(payload.iv) },
          key,
          base64ToBytes(payload.ct)
        );
        backup = JSON.parse(new TextDecoder().decode(plain));
        if (!backup || backup.app !== 'dvoje' || backup.backup !== 2 || !backup.state) throw new Error('bad backup');
      } catch (error) {
        toast('Неверный пароль или повреждённая копия');
        return;
      }
    } else if (payload && payload.app === 'dvoje' && payload.state) {
      backup = { state: payload.state, media: payload.photos || {} };
    } else {
      throw new Error('bad file');
    }
    confirmSheet({
      title: 'Заменить данные?',
      text: 'Текущие воспоминания, даты, фото и счётчики будут заменены данными из копии.',
      confirmLabel: 'Заменить',
      onConfirm: async () => {
        state = normalize(backup.state);
        state.deviceId = uid();
        resetRoomFolder();
        await clearAllPhotos();
        for (const id of Object.keys(backup.media || {})) {
          if (backup.media[id]) await putPhoto(id, backup.media[id]);
        }
        save();
        closeSheet();
        boot();
        toast('Данные восстановлены');
      },
    });
  } catch (error) {
    toast('Это не файл резервной копии «Двое»');
  }
}

function base64UrlEncode(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

async function shareProfile() {
  const payload = { me: state.me, partner: state.partner, start: state.start };
  const link = location.origin + location.pathname + '#p=' + base64UrlEncode(JSON.stringify(payload));
  const ok = await copyText(link);
  toast(ok ? 'Ссылка на профиль скопирована' : link);
}

function handleProfileHash() {
  const hash = location.hash;
  if (!hash.startsWith('#p=')) return;
  try {
    const payload = JSON.parse(base64UrlDecode(hash.slice(3)));
    if (!payload.me || !payload.partner || !payload.start) throw new Error('bad profile');
    history.replaceState(null, '', location.pathname + location.search);
    const wrap = document.createElement('div');
    wrap.innerHTML = j(
      '<h2>Профиль пары</h2>',
      '<p class="sheet-sub">', esc(payload.me), ' и ', esc(payload.partner), ' вместе с ',
      formatFull(parseISO(payload.start)), '. Применить этот профиль на этом телефоне?</p>',
      '<div class="sheet-actions">',
      '<button class="btn btn-primary" type="button" data-apply>Применить</button>',
      '<button class="btn btn-ghost" type="button" data-cancel>Не сейчас</button>',
      '</div>'
    );
    wrap.querySelector('[data-apply]').addEventListener('click', () => {
      state.me = String(payload.me).slice(0, 24);
      state.partner = String(payload.partner).slice(0, 24);
      state.start = payload.start;
      state.profileUpdatedAt = Date.now();
      save();
      closeSheet();
      boot();
      toast('Профиль применён');
    });
    wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);
    showSheet(wrap);
  } catch (error) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

/* ---------------- reset ---------------- */

function resetAll() {
  confirmSheet({
    title: 'Стереть всё?',
    text: 'Пропадут имена, воспоминания, фото, даты и счётчики. Отменить это будет нельзя.',
    confirmLabel: 'Стереть навсегда',
    onConfirm: async () => {
      try {
        const db = await openDB();
        if (db) {
          await new Promise((resolve) => {
            const tx = db.transaction('photos', 'readwrite');
            tx.objectStore('photos').clear();
            tx.oncomplete = resolve;
            tx.onerror = resolve;
          });
        }
      } catch (error) {}
      localStorage.removeItem(STORE);
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(LOCK_REMEMBER_KEY);
      localStorage.removeItem('dvoje.onboarded');
      lockConfig = null;
      location.replace(location.pathname);
    },
  });
}

/* ---------------- sync (Supabase) ---------------- */

let dirty = false;
let applyingRemote = false;
let syncTimer = null;
let syncInFlight = false;
let syncQueued = false;
let syncStatus = 'off';
let syncError = '';
let syncPoll = null;
let realtimeSocket = null;
let realtimeTopic = '';
let realtimeRef = 1;
let realtimeJoinRef = '';
let realtimeReady = false;
let realtimeHeartbeat = null;
let realtimeRetry = null;
let realtimeStopped = false;
let realtimeSyncTimer = null;
let realtimeGeneration = 0;

function saveQuiet() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch (error) {}
}

function makeSyncCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return code.match(/.{1,4}/g).join('-');
}

function stableStringify(value) {
  if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map((key) => JSON.stringify(key) + ':' + stableStringify(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

function payloadOf(source) {
  return {
    v: 1,
    me: source.me || '',
    partner: source.partner || '',
    start: source.start || '',
    profileUpdatedAt: Number(source.profileUpdatedAt) || 0,
    counters: source.counters || {},
    checkins: source.checkins || {},
    poops: source.poops || {},
    wishes: (source.wishes || []).map((item) => ({ ...item })),
    memories: (source.memories || []).map((item) => ({ ...item })),
    dates: (source.dates || []).map((item) => ({ ...item })),
    plans: (source.plans || []).map((item) => ({ ...item })),
    messages: (source.messages || []).map((item) => ({ ...item })),
    quarrels: source.quarrels || {},
    counterRevisions: source.counterRevisions || { quarrels: {}, offenses: { me: {}, partner: {} } },
    offenses: {
      me: (source.offenses && source.offenses.me) || {},
      partner: (source.offenses && source.offenses.partner) || {},
    },
    nuts: (source.nuts || []).map((item) => ({ id: item.id, count: Number(item.count) || (Number(item.me) || 0) + (Number(item.partner) || 0), updatedAt: Number(item.updatedAt) || 0 })),
    lastSeen: source.lastSeen || {},
    answers: (source.answers || []).map((item) => ({ ...item })),
    checkinLog: (source.checkinLog || []).map((item) => ({ ...item })),
    places: (source.places || []).map((item) => ({ ...item })),
    lastRead: source.lastRead || {},
    versions: source.versions || {},
    jar: {
      goal: Number(source.jar && source.jar.goal) || 0,
      goalUpdatedAt: Number(source.jar && source.jar.goalUpdatedAt) || 0,
      entries: (source.jar && source.jar.entries ? source.jar.entries : []).map((item) => ({ ...item })),
    },
  };
}

function fromPayload(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const counters = {};
  const rawCounters = payload.counters && typeof payload.counters === 'object' ? payload.counters : {};
  for (const device of Object.keys(rawCounters)) {
    const part = rawCounters[device];
    if (!part || typeof part !== 'object') continue;
    counters[device] = {
      hug: Number(part.hug) || 0,
      kiss: Number(part.kiss) || 0,
      love: Number(part.love) || 0,
    };
  }
  const checkins = {};
  const rawCheckins = payload.checkins && typeof payload.checkins === 'object' ? payload.checkins : {};
  for (const device of Object.keys(rawCheckins)) {
    const entry = rawCheckins[device];
    if (!entry || !entry.date) continue;
    checkins[device] = { date: String(entry.date), mood: String(entry.mood || '') };
  }
  const poops = {};
  const rawPoops = payload.poops && typeof payload.poops === 'object' ? payload.poops : {};
  for (const device of Object.keys(rawPoops)) {
    const entry = rawPoops[device];
    if (!entry || typeof entry !== 'object') continue;
    poops[device] = {
      count: Math.max(0, Number(entry.count) || 0),
      startedAt: Number(entry.startedAt) || 0,
    };
  }
  return {
    me: String(payload.me || ''),
    partner: String(payload.partner || ''),
    start: String(payload.start || ''),
    profileUpdatedAt: Number(payload.profileUpdatedAt) || 0,
    counters,
    checkins,
    poops,
    wishes: normalizeEntities(payload.wishes),
    memories: normalizeEntities(payload.memories).map((item) => ({
      ...item,
      gallery: normalizeGallery(item.gallery),
      photoCaption: String(item.photoCaption || '').slice(0, 120),
      tags: Array.isArray(item.tags) ? item.tags.map((tag) => String(tag).slice(0, 24)).filter(Boolean).slice(0, 8) : [],
    })),
    dates: normalizeEntities(payload.dates),
    plans: normalizeEntities(payload.plans),
    messages: normalizeEntities(payload.messages),
    jar: normalizeJar(payload.jar),
    quarrels: normalizeDeviceCounts(payload.quarrels),
    counterRevisions: normalizeCounterRevisions(payload.counterRevisions),
    offenses: {
      me: normalizeDeviceCounts(payload.offenses && payload.offenses.me),
      partner: normalizeDeviceCounts(payload.offenses && payload.offenses.partner),
    },
    nuts: normalizeNuts(payload.nuts),
    lastSeen: normalizeTimestamps(payload.lastSeen),
    answers: normalizeEntities(payload.answers),
    checkinLog: normalizeEntities(payload.checkinLog),
    places: normalizeEntities(payload.places),
    lastRead: normalizeTimestamps(payload.lastRead),
    versions: normalizeVersions(payload.versions),
  };
}

function mergeEntities(localList, remoteList) {
  const map = new Map();
  for (const item of [...(localList || []), ...(remoteList || [])]) {
    if (!item || !item.id) continue;
    const current = map.get(item.id);
    if (!current || (Number(item.updatedAt) || 0) > (Number(current.updatedAt) || 0)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

function mergePoops(localPoops, remotePoops) {
  const out = {};
  for (const source of [localPoops || {}, remotePoops || {}]) {
    for (const device of Object.keys(source)) {
      const entry = source[device];
      if (!entry || typeof entry !== 'object') continue;
      const count = Math.max(0, Number(entry.count) || 0);
      const startedAt = Number(entry.startedAt) || 0;
      const prev = out[device];
      if (!prev || startedAt > prev.startedAt || (startedAt === prev.startedAt && count > prev.count)) {
        out[device] = { count, startedAt };
      }
    }
  }
  return out;
}

function mergeVersions(localVersions, remoteVersions) {
  const out = {};
  for (const source of [localVersions || {}, remoteVersions || {}]) {
    for (const device of Object.keys(source)) {
      const entry = source[device];
      if (!entry || typeof entry !== 'object') continue;
      const prev = out[device];
      if (!prev || (Number(entry.at) || 0) > (Number(prev.at) || 0)) {
        out[device] = { build: Number(entry.build) || 0, at: Number(entry.at) || 0 };
      }
    }
  }
  return out;
}

function mergeDeviceCounts(localCounts, remoteCounts) {
  const out = {};
  for (const source of [localCounts || {}, remoteCounts || {}]) {
    for (const key of Object.keys(source)) {
      out[key] = Math.max(Number(out[key]) || 0, Number(source[key]) || 0);
    }
  }
  return out;
}

function mergeChatMessages(localMessages, remoteMessages) {
  const map = new Map();
  for (const item of [...(localMessages || []), ...(remoteMessages || [])]) {
    if (!item || !item.id) continue;
    const current = map.get(item.id);
    if (!current) {
      map.set(item.id, { ...item, reactions: { ...(item.reactions || {}) } });
      continue;
    }
    const newer = (Number(item.updatedAt) || 0) > (Number(current.updatedAt) || 0) ? item : current;
    const older = newer === item ? current : item;
    map.set(item.id, {
      ...current,
      ...newer,
      reactions: { ...(older.reactions || {}), ...(newer.reactions || {}) },
    });
  }
  return Array.from(map.values());
}

function mergeJar(localJar, remoteJar) {
  const local = localJar || {};
  const remote = remoteJar || {};
  const remoteNewer = (Number(remote.goalUpdatedAt) || 0) > (Number(local.goalUpdatedAt) || 0);
  return {
    goal: Math.max(0, Number(remoteNewer ? remote.goal : local.goal) || 0),
    goalUpdatedAt: Math.max(Number(local.goalUpdatedAt) || 0, Number(remote.goalUpdatedAt) || 0),
    entries: mergeEntities(local.entries, remote.entries),
  };
}

function normalizeCounterRevisions(raw) {
  const out = { quarrels: {}, offenses: { me: {}, partner: {} } };
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw.quarrels || {})) out.quarrels[key] = Number(raw.quarrels[key]) || 0;
  for (const person of ['me', 'partner']) {
    for (const key of Object.keys((raw.offenses && raw.offenses[person]) || {})) {
      out.offenses[person][key] = Number(raw.offenses[person][key]) || 0;
    }
  }
  return out;
}

function mergeRevisedCounts(localMap, remoteMap, localRev, remoteRev) {
  const out = {};
  const keys = new Set([...Object.keys(localMap || {}), ...Object.keys(remoteMap || {})]);
  for (const key of keys) {
    const lv = Number(localMap && localMap[key]) || 0;
    const rv = Number(remoteMap && remoteMap[key]) || 0;
    const lt = Number(localRev && localRev[key]) || 0;
    const rt = Number(remoteRev && remoteRev[key]) || 0;
    if (lt > rt) out[key] = lv;
    else if (rt > lt) out[key] = rv;
    else out[key] = Math.max(lv, rv);
  }
  return out;
}

function mergeRevisions(localRev, remoteRev) {
  const out = {};
  for (const source of [localRev || {}, remoteRev || {}]) {
    for (const key of Object.keys(source)) out[key] = Math.max(Number(out[key]) || 0, Number(source[key]) || 0);
  }
  return out;
}

function mergeCounterRevisions(localRaw, remoteRaw) {
  const local = normalizeCounterRevisions(localRaw);
  const remote = normalizeCounterRevisions(remoteRaw);
  return {
    quarrels: mergeRevisions(local.quarrels, remote.quarrels),
    offenses: {
      me: mergeRevisions(local.offenses.me, remote.offenses.me),
      partner: mergeRevisions(local.offenses.partner, remote.offenses.partner),
    },
  };
}

function mergeStates(local, remote) {
  if (!remote) return local;
  const newerProfile = (remote.profileUpdatedAt || 0) > (local.profileUpdatedAt || 0);
  const profile = newerProfile ? remote : local;
  const counterRevisions = mergeCounterRevisions(local.counterRevisions, remote.counterRevisions);
  const counters = {};
  for (const source of [local, remote]) {
    for (const device of Object.keys(source.counters || {})) {
      const part = source.counters[device] || {};
      const prev = counters[device] || { hug: 0, kiss: 0, love: 0 };
      counters[device] = {
        hug: Math.max(prev.hug, Number(part.hug) || 0),
        kiss: Math.max(prev.kiss, Number(part.kiss) || 0),
        love: Math.max(prev.love, Number(part.love) || 0),
      };
    }
  }
  const checkins = {};
  for (const source of [local, remote]) {
    for (const device of Object.keys(source.checkins || {})) {
      const entry = source.checkins[device];
      if (!entry || !entry.date) continue;
      const prev = checkins[device];
      if (!prev || entry.date > prev.date) checkins[device] = { date: String(entry.date), mood: String(entry.mood || '') };
    }
  }
  return {
    ...local,
    me: profile.me,
    partner: profile.partner,
    start: profile.start,
    profileUpdatedAt: profile.profileUpdatedAt,
    counters,
    checkins,
    poops: mergePoops(local.poops, remote.poops),
    wishes: mergeEntities(local.wishes, remote.wishes),
    memories: mergeMemories(local.memories, remote.memories),
    dates: mergeEntities(local.dates, remote.dates),
    plans: mergeEntities(local.plans, remote.plans),
    messages: mergeChatMessages(local.messages, remote.messages),
    jar: mergeJar(local.jar, remote.jar),
    quarrels: mergeRevisedCounts(local.quarrels, remote.quarrels, local.counterRevisions && local.counterRevisions.quarrels, remote.counterRevisions && remote.counterRevisions.quarrels),
    offenses: {
      me: mergeRevisedCounts(local.offenses && local.offenses.me, remote.offenses && remote.offenses.me, local.counterRevisions && local.counterRevisions.offenses && local.counterRevisions.offenses.me, remote.counterRevisions && remote.counterRevisions.offenses && remote.counterRevisions.offenses.me),
      partner: mergeRevisedCounts(local.offenses && local.offenses.partner, remote.offenses && remote.offenses.partner, local.counterRevisions && local.counterRevisions.offenses && local.counterRevisions.offenses.partner, remote.counterRevisions && remote.counterRevisions.offenses && remote.counterRevisions.offenses.partner),
    },
    counterRevisions,
    nuts: mergeEntities(local.nuts, remote.nuts),
    lastSeen: mergeDeviceCounts(local.lastSeen, remote.lastSeen),
    answers: mergeEntities(local.answers, remote.answers),
    checkinLog: mergeEntities(local.checkinLog, remote.checkinLog),
    places: mergeEntities(local.places, remote.places),
    lastRead: mergeDeviceCounts(local.lastRead, remote.lastRead),
    versions: mergeVersions(local.versions, remote.versions),
  };
}

function applyMerged(merged) {
  applyingRemote = true;
  state.me = merged.me;
  state.partner = merged.partner;
  state.start = merged.start;
  state.profileUpdatedAt = merged.profileUpdatedAt;
  state.counters = merged.counters;
  state.checkins = merged.checkins || {};
  state.poops = merged.poops || {};
  state.wishes = merged.wishes || [];
  state.memories = merged.memories;
  state.dates = merged.dates;
  state.plans = merged.plans;
  state.messages = merged.messages || [];
  state.jar = merged.jar || { goal: 0, goalUpdatedAt: 0, entries: [] };
  state.quarrels = merged.quarrels || {};
  state.counterRevisions = normalizeCounterRevisions(merged.counterRevisions);
  state.offenses = merged.offenses || { me: {}, partner: {} };
  state.nuts = merged.nuts || [];
  state.lastSeen = merged.lastSeen || {};
  state.answers = merged.answers || [];
  state.checkinLog = merged.checkinLog || [];
  state.places = merged.places || [];
  state.lastRead = merged.lastRead || {};
  state.versions = merged.versions || {};
  saveQuiet();
  renderAll();
  applyingRemote = false;
  dirty = false;
}

function describeSyncError(error) {
  const message = String(error && error.message ? error.message : error);
  if (message.includes('404') || message.includes('PGRST202')) return 'Функции не найдены. Выполните SQL из инструкции.';
  if (message.includes('401') || message.includes('Invalid API key') || message.includes('JWT')) return 'Проверьте Project URL и anon key.';
  if (message.includes('Failed to fetch') || message.includes('NetworkError') || message.includes('Load failed')) return 'Нет связи с Supabase. Проверьте интернет.';
  if (message.includes('расшифровать') || message.includes('decrypt')) return 'Код пары не подходит к этим данным.';
  return message.slice(0, 160) || 'Ошибка синхронизации.';
}

async function rpcCall(name, body) {
  const base = String(state.sync.url || '').trim().replace(/\/+$/, '');
  const key = String(state.sync.key || '').trim();
  if (!base || !key) throw new Error('Не заполнены Project URL или anon key.');
  const response = await fetch(base + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    let detail = text;
    try {
      const parsed = JSON.parse(text);
      detail = parsed.message || parsed.hint || text;
    } catch (error) {}
    throw new Error('HTTP ' + response.status + ': ' + detail);
  }
  return text ? JSON.parse(text) : null;
}

function setSyncStatus(status, message) {
  syncStatus = status;
  syncError = message || '';
  renderSync();
  renderPending();
}

async function syncNow(reason) {
  if (!state.sync || !state.sync.enabled) {
    setSyncStatus('off');
    return;
  }
  if (syncInFlight) {
    syncQueued = true;
    return;
  }
  if (!navigator.onLine) {
    setSyncStatus('offline');
    return;
  }
  syncInFlight = true;
  setSyncStatus('syncing');
  const wasEmpty = !hasProfile();
  try {
    await uploadPendingPhotos();
    let done = false;
    let didPush = false;
    for (let attempt = 0; attempt < 3 && !done; attempt += 1) {
      const pulled = await rpcCall('couple_pull', { p_code: state.sync.code });
      const rawPayload = pulled && pulled.payload ? pulled.payload : null;
      const remote = rawPayload ? fromPayload(await decryptPayload(rawPayload)) : null;
      const version = pulled && pulled.version ? Number(pulled.version) : 0;
      const merged = remote ? mergeStates(state, remote) : state;
      const mergedPayload = payloadOf(merged);
      const differs = !remote || stableStringify(mergedPayload) !== stableStringify(payloadOf(remote));
      if (remote) applyMerged(merged);
      if (differs) {
        const pushed = await rpcCall('couple_push', {
          p_code: state.sync.code,
          p_payload: await encryptPayload(mergedPayload),
          p_version: version,
        });
        const newVersion = pushed ? Number(pushed.version) : 0;
        if (!newVersion) continue;
        state.sync.lastVersion = newVersion;
        didPush = true;
      } else {
        state.sync.lastVersion = version;
      }
      state.sync.lastSyncAt = Date.now();
      dirty = false;
      saveQuiet();
      done = true;
    }
    if (!done) throw new Error('Конфликт версий. Попробуйте ещё раз.');
    if (wasEmpty && hasProfile()) boot();
    setSyncStatus('ok');
    if (didPush) realtimePublish();
    registerReminders();
  } catch (error) {
    setSyncStatus('error', describeSyncError(error));
  } finally {
    syncInFlight = false;
    if (syncQueued) {
      syncQueued = false;
      setTimeout(() => syncNow('queued'), 600);
    }
  }
}

function realtimeSend(message) {
  if (!realtimeSocket || realtimeSocket.readyState !== 1) return;
  try {
    realtimeSocket.send(JSON.stringify(message));
  } catch (error) {}
}

function realtimeStop() {
  realtimeStopped = true;
  realtimeGeneration += 1;
  realtimeReady = false;
  clearInterval(realtimeHeartbeat);
  clearTimeout(realtimeRetry);
  clearTimeout(realtimeSyncTimer);
  realtimeHeartbeat = null;
  realtimeRetry = null;
  if (realtimeSocket) {
    try {
      realtimeSocket.close();
    } catch (error) {}
  }
  realtimeSocket = null;
}

async function realtimeStart() {
  realtimeStop();
  if (!state.sync.enabled || !('WebSocket' in window)) return;
  realtimeStopped = false;
  const codeAtStart = state.sync.code;
  const token = realtimeGeneration;
  const folder = await roomFolder();
  if (token !== realtimeGeneration || !state.sync.enabled || state.sync.code !== codeAtStart) return;
  const generation = ++realtimeGeneration;
  realtimeTopic = 'realtime:room:' + folder;
  const url = syncBase().replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(state.sync.key) + '&vsn=1.0.0';
  try {
    realtimeSocket = new WebSocket(url);
  } catch (error) {
    return;
  }
  realtimeSocket.onopen = () => {
    if (generation !== realtimeGeneration) return;
    realtimeRef += 1;
    realtimeJoinRef = String(realtimeRef);
    realtimeSend({
      topic: realtimeTopic,
      event: 'phx_join',
      payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [] } },
      ref: realtimeJoinRef,
      join_ref: realtimeJoinRef,
    });
    clearInterval(realtimeHeartbeat);
    realtimeHeartbeat = setInterval(() => {
      realtimeRef += 1;
      realtimeSend({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(realtimeRef) });
    }, 25000);
  };
  realtimeSocket.onmessage = (event) => {
    if (generation !== realtimeGeneration) return;
    let message;
    try {
      message = JSON.parse(event.data);
    } catch (error) {
      return;
    }
    if (message.event === 'phx_reply' && message.ref === realtimeJoinRef && message.payload && message.payload.status === 'ok') {
      realtimeReady = true;
    }
    if (message.event === 'broadcast' && message.payload && message.payload.event === 'sync') {
      clearTimeout(realtimeSyncTimer);
      realtimeSyncTimer = setTimeout(() => syncNow('realtime'), 250);
    }
    if (message.event === 'broadcast' && message.payload && message.payload.event === 'typing') {
      showTyping(message.payload.payload && message.payload.payload.name);
    }
    if (message.event === 'broadcast' && message.payload && message.payload.event === 'read') {
      const data = message.payload.payload || {};
      if (data.device && data.device !== state.deviceId) {
        state.lastRead = state.lastRead || {};
        state.lastRead[data.device] = Math.max(Number(state.lastRead[data.device]) || 0, Number(data.at) || Date.now());
        renderChat();
      }
    }
  };
  realtimeSocket.onclose = () => {
    if (generation !== realtimeGeneration) return;
    realtimeReady = false;
    clearInterval(realtimeHeartbeat);
    if (!realtimeStopped && state.sync.enabled) {
      clearTimeout(realtimeRetry);
      realtimeRetry = setTimeout(() => realtimeStart(), 3000);
    }
  };
  realtimeSocket.onerror = () => {
    if (generation !== realtimeGeneration) return;
  };
}

function realtimePublish() {
  if (!realtimeReady || !realtimeSocket) return;
  realtimeRef += 1;
  realtimeSend({
    topic: realtimeTopic,
    event: 'broadcast',
    payload: { type: 'broadcast', event: 'sync', payload: { at: Date.now() } },
    ref: String(realtimeRef),
  });
}

function scheduleSync(delay) {
  if (!state.sync || !state.sync.enabled) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow('local'), delay || 1400);
}

function startSyncPolling() {
  clearInterval(syncPoll);
  syncPoll = setInterval(() => {
    if (document.visibilityState === 'visible' && state.sync.enabled && !syncInFlight) syncNow('poll');
  }, 10000);
}

function lastSyncLabel() {
  if (!state.sync.lastSyncAt) return 'Ещё не синхронизировались.';
  const date = new Date(state.sync.lastSyncAt);
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return iso(date) === iso() ? 'Обновлено в ' + time : 'Обновлено ' + dateShort.format(date) + ' в ' + time;
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return value + ' Б';
  if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' КБ';
  if (value < 1024 * 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' МБ';
  return (value / (1024 * 1024 * 1024)).toFixed(2) + ' ГБ';
}

function pendingMediaCount() {
  let count = 0;
  for (const memory of state.memories || []) {
    if (!memory || memory.deleted) continue;
    if (memory.photo && !memory.photoUrl) count += 1;
    for (const item of memory.gallery || []) if (item && (item.local || !item.url)) count += 1;
  }
  for (const place of state.places || []) if (place && !place.deleted && place.photo && !place.photoUrl) count += 1;
  for (const message of state.messages || []) {
    if (!message || message.deleted) continue;
    if (message.type === 'photo' && !message.photoUrl) count += 1;
    if (message.type === 'video' && !message.videoUrl) count += 1;
  }
  return count;
}

function openSyncDiagnostics() {
  const online = navigator.onLine;
  const pending = pendingMediaCount();
  const partnerSeen = Object.entries(state.lastSeen || {}).filter(([device, at]) => device !== state.deviceId && Number(at) > 0).map(([, at]) => Number(at));
  const latestSeen = partnerSeen.length ? Math.max(...partnerSeen) : 0;
  const partnerVersions = Object.entries(state.versions || {}).filter(([device, entry]) => device !== state.deviceId && entry && Number(entry.build) > 0).sort((a, b) => (Number(b[1].at) || 0) - (Number(a[1].at) || 0));
  const latestVersion = partnerVersions[0];
  const partnerStatus = !latestSeen && !latestVersion
    ? 'Нет данных от партнёра'
    : latestVersion && Number(latestVersion[1].build) < APP_BUILD
      ? 'Старая версия приложения — обмен может не работать'
      : latestSeen
        ? (Date.now() - latestSeen < 180000 ? 'В сети' : 'Был(а) в сети ' + relativeSeen(Date.now() - latestSeen) + ' назад')
        : 'Версия актуальна';
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Диагностика синхронизации</h2>',
    '<p class="sheet-sub">Что происходит с обменом между телефонами.</p>',
    '<div class="diag-list">',
    '<div class="stat-line"><span>Интернет</span><b>', online ? 'Есть' : 'Нет — отправим позже', '</b></div>',
    '<div class="stat-line"><span>Статус</span><b>', esc(syncStatus === 'error' ? (syncError || 'Ошибка') : syncStatus === 'syncing' ? 'Синхронизируемся…' : syncStatus === 'off' ? 'Выключена' : 'Подключено'), '</b></div>',
    '<div class="stat-line"><span>Последняя синхронизация</span><b>', esc(lastSyncLabel()), '</b></div>',
    '<div class="stat-line"><span>Ждёт отправки</span><b>', (dirty || syncQueued || syncInFlight ? 'да' : 'нет'), pending ? ' · медиа: ' + pending : '', '</b></div>',
    '<div class="stat-line"><span>Партнёр</span><b>', esc(partnerStatus), '</b></div>',
    '<div class="stat-line"><span>Версия партнёра</span><b>', latestVersion ? esc(String(latestVersion[1].build)) : '—', '</b></div>',
    '</div>',
    '<div class="sheet-actions"><button class="btn btn-primary" type="button" data-diag-retry>Повторить синхронизацию</button></div>',
    '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
  );
  showSheet(wrap);
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  wrap.querySelector('[data-diag-retry]').addEventListener('click', () => {
    closeSheet();
    toast('Синхронизируем…');
    syncNow('diagnostics');
  });
}

async function listRoomStorage() {
  const folder = await roomFolder();
  const files = [];
  for (let offset = 0; offset < 10000; offset += 100) {
    const response = await fetch(syncBase() + '/storage/v1/object/list/memories', {
      method: 'POST',
      headers: { ...syncHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix: folder, limit: 100, offset }),
    });
    if (!response.ok) throw new Error('storage list ' + response.status);
    const page = await response.json();
    if (!Array.isArray(page) || !page.length) break;
    files.push(...page.filter((item) => item && item.id).map((item) => ({
      path: folder + '/' + item.name,
      size: Number(item.metadata && item.metadata.size) || 0,
      createdAt: item.created_at || '',
    })));
    if (page.length < 100) break;
  }
  return files;
}

function referencedStoragePaths() {
  const paths = new Set();
  const add = (url) => {
    if (typeof url !== 'string') return;
    const marker = '/storage/v1/object/public/memories/';
    const index = url.indexOf(marker);
    if (index < 0) return;
    paths.add(decodeURIComponent(url.slice(index + marker.length).split('?')[0]));
  };
  for (const memory of state.memories || []) {
    if (!memory || memory.deleted) continue;
    add(memory.photoUrl);
    add(memory.thumbUrl);
    for (const item of memory.gallery || []) {
      if (!item) continue;
      add(item.url);
      add(item.thumb);
    }
  }
  for (const message of state.messages || []) {
    if (!message || message.deleted) continue;
    add(message.photoUrl);
    add(message.videoUrl);
    add(message.audioUrl);
  }
  for (const place of state.places || []) {
    if (!place || place.deleted) continue;
    add(place.photoUrl);
    add(place.thumbUrl);
  }
  return paths;
}

async function openStorageCleanup() {
  if (!state.sync.enabled) {
    toast('Синхронизация не подключена');
    return;
  }
  const wrap = document.createElement('div');
  wrap.innerHTML = '<h2>Storage</h2><p class="sheet-sub">Проверяем файлы в облаке…</p>';
  showSheet(wrap);
  try {
    await syncNow('storage-scan');
    const files = await listRoomStorage();
    const referenced = referencedStoragePaths();
    const orphans = files.filter((file) => !referenced.has(file.path));
    const old = orphans.filter((file) => Date.now() - new Date(file.createdAt).getTime() > 3600000);
    const total = files.reduce((sum, file) => sum + file.size, 0);
    const orphanBytes = orphans.reduce((sum, file) => sum + file.size, 0);
    wrap.innerHTML = j(
      '<h2>Storage</h2>',
      '<p class="sheet-sub">Сколько занимают фото и видео в облаке.</p>',
      '<div class="diag-list">',
      '<div class="stat-line"><span>Всего файлов</span><b>', files.length, '</b></div>',
      '<div class="stat-line"><span>Занято</span><b>', formatBytes(total), '</b></div>',
      '<div class="stat-line"><span>Осиротевших</span><b>', orphans.length, ' · ', formatBytes(orphanBytes), '</b></div>',
      '</div>',
      '<p class="micro">Осиротевшие — файлы, на которые нет ссылок в воспоминаниях, чате или местах. Удаляются только старше часа.</p>',
      old.length ? '<div class="sheet-actions"><button class="btn btn-primary" type="button" data-clean-storage="' + esc(old.map((file) => file.path).join('|')) + '">Очистить ' + old.length + '</button></div>' : '<p class="micro">Чистить нечего.</p>',
      '<button class="link sheet-close" type="button" data-close>Закрыть</button>'
    );
    wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
    const cleanButton = wrap.querySelector('[data-clean-storage]');
    if (cleanButton) {
      cleanButton.addEventListener('click', () => {
        const paths = cleanButton.dataset.cleanStorage.split('|').filter(Boolean);
        confirmSheet({
          title: 'Удалить осиротевшие файлы?',
          text: 'Будет удалено ' + paths.length + ' файлов на ' + formatBytes(orphanBytes) + '.',
          confirmLabel: 'Удалить',
          onConfirm: async () => {
            let removed = 0;
            for (const path of paths) {
              try {
                const response = await fetch(syncBase() + '/storage/v1/object/memories/' + path, { method: 'DELETE', headers: syncHeaders() });
                if (response.ok) removed += 1;
              } catch (error) {}
            }
            closeSheet();
            toast('Удалено файлов: ' + removed);
            openStorageCleanup();
          },
        });
      });
    }
  } catch (error) {
    wrap.innerHTML = '<h2>Storage</h2><p class="sheet-sub">Не получилось получить список файлов: ' + esc(error.message || 'ошибка') + '</p><button class="link" type="button" data-close>Закрыть</button>';
    wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  }
}

function renderSync() {
  const badge = $('#sync-badge');
  const body = $('#sync-body');
  if (!badge || !body || !state.sync) return;
  const enabled = Boolean(state.sync.enabled);
  badge.className = 'badge';
  if (!enabled) {
    badge.textContent = 'выкл';
  } else if (!navigator.onLine || syncStatus === 'offline') {
    badge.textContent = 'офлайн';
    badge.classList.add('err');
  } else if (syncStatus === 'error') {
    badge.textContent = 'ошибка';
    badge.classList.add('err');
  } else if (syncStatus === 'syncing') {
    badge.textContent = '…';
  } else {
    badge.textContent = 'вкл';
    badge.classList.add('on');
  }

  if (!enabled) {
    body.innerHTML = j(
      '<p class="micro">Сейчас у каждого телефона своя история. Подключите общее облако — и воспоминания, даты и счётчики станут одинаковыми. Фото остаются на телефоне, где добавлены.</p>',
      '<div class="sync-actions"><button class="btn btn-soft" type="button" data-sync="setup">Подключить</button></div>'
    );
    return;
  }

  let dot = '';
  let title = 'Подключено';
  let subtitle = lastSyncLabel();
  if (!navigator.onLine || syncStatus === 'offline') {
    dot = 'err';
    title = 'Нет сети';
    subtitle = 'Изменения сохранены — отправим, когда появится интернет.';
  } else if (syncStatus === 'syncing') {
    dot = 'wait';
    title = 'Синхронизируемся…';
    subtitle = 'Секунду.';
  } else if (syncStatus === 'error') {
    dot = 'err';
    title = 'Не получилось';
    subtitle = syncError || 'Проверьте настройки.';
  }

  body.innerHTML = j(
    '<div class="sync-status"><span class="sync-dot ', dot, '"></span><span><b>', title, '</b><small>', esc(subtitle), '</small></span></div>',
    '<div class="sync-actions">',
    '<button class="btn btn-soft" type="button" data-sync="now">Синхронизировать</button>',
    '<button class="btn btn-soft" type="button" data-sync="diagnostics">Диагностика</button>',
    '<button class="btn btn-soft" type="button" data-sync="invite">Доступ для второй половинки</button>',
    '<button class="btn btn-soft" type="button" data-sync="help">Инструкция</button>',
    '<button class="btn btn-soft" type="button" data-sync="off">Отключить</button>',
    '</div>',
    '<p class="micro" style="margin-top:10px">Код пары: <b>', esc(state.sync.code), '</b>. Версия ', APP_VERSION, '.</p>'
  );
}

function openSyncSetup(prefill) {
  const config = prefill || state.sync || {};
  const code = config.code || '';
  const hasDefaults = Boolean(SYNC_DEFAULTS.url && SYNC_DEFAULTS.key);
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Синхронизация</h2>',
    '<p class="sheet-sub">',
    hasDefaults ? 'Облако уже настроено. Введите код пары — он одинаковый на обоих телефонах.' : 'Введите данные проекта Supabase и код пары.',
    '</p>',
    '<form class="form" novalidate>',
    '<label class="field"><span>Код пары</span><input name="code" maxlength="40" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Например, K7M2-9QXA-4TWD" value="', esc(code), '"></label>',
    '<p class="micro">Код — это пароль от вашей комнаты. Придумайте свой или возьмите готовый.</p>',
    '<details class="advanced"', hasDefaults ? '' : ' open', '>',
    '<summary>Другое облако</summary>',
    '<label class="field"><span>Project URL</span><input name="url" placeholder="https://xxxx.supabase.co" inputmode="url" autocapitalize="off" spellcheck="false" value="', esc(config.url && !hasDefaults ? config.url : ''), '"></label>',
    '<label class="field"><span>anon public key</span><input name="key" placeholder="eyJhbGciOi…" autocapitalize="off" spellcheck="false" value="', esc(config.key && !hasDefaults ? config.key : ''), '"></label>',
    '</details>',
    '<button class="btn btn-primary" type="submit">Подключить</button>',
    '<button class="btn btn-ghost" type="button" data-help>Как настроить Supabase</button>',
    '<button class="link" type="button" data-cancel>Отмена</button>',
    '</form>'
  );
  const form = wrap.querySelector('form');
  wrap.querySelector('[data-help]').addEventListener('click', openSyncHelp);
  wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const codeValue = String(data.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const customUrl = String(data.get('url') || '').trim().replace(/\/+$/, '');
    const customKey = String(data.get('key') || '').trim();
    const url = customUrl || SYNC_DEFAULTS.url || '';
    const key = customKey || SYNC_DEFAULTS.key || '';
    if (codeValue.length < 6) {
      toast('Введите код пары');
      form.querySelector('[name="code"]').focus();
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      toast('Ссылка проекта должна начинаться с https://');
      return;
    }
    if (key.length < 30) {
      toast('Вставьте anon public key целиком');
      return;
    }
    state.sync = {
      url,
      key,
      code: codeValue,
      enabled: true,
      lastVersion: 0,
      lastSyncAt: 0,
    };
    resetRoomFolder();
    realtimeStart();
    save();
    setTimeout(() => syncPushRegistration(), 900);
    startPresence();
    closeSheet();
    setSyncStatus('syncing');
    toast('Подключаемся к облаку…');
    syncNow('setup');
  });

  showSheet(wrap);
}

function openSyncHelp() {
  const template = $('#sql-setup');
  const sql = template ? template.content.textContent.trim() : '';
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Как настроить Supabase</h2>',
    '<p class="sheet-sub">Это бесплатно и делается один раз. Одному из вас — пять минут.</p>',
    '<ol class="steps">',
    '<li><b>Создайте проект.</b> Откройте supabase.com, войдите через GitHub, нажмите New project. Имя любое, пароль базы любой (не потеряйте), регион — ближайший.</li>',
    '<li><b>Выполните SQL.</b> В проекте откройте SQL Editor → New query, вставьте код ниже и нажмите Run. Должно появиться Success.</li>',
    '<li><b>Скопируйте ключи.</b> Project Settings → API: нужны Project URL и ключ anon public.</li>',
    '<li><b>Подключите.</b> Закройте инструкцию, вставьте URL и ключ в поля, нажмите «Подключить».</li>',
    '</ol>',
    '<pre class="sql-box">', esc(sql), '</pre>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="button" data-copy>Скопировать SQL</button>',
    '<button class="btn btn-ghost" type="button" data-close>Закрыть</button>',
    '</div>',
    '<p class="micro">Ключ anon публичный — по нему нельзя прочитать ваши данные без кода пары. Сам код никому, кроме второй половинки, не передавайте.</p>'
  );
  wrap.querySelector('[data-copy]').addEventListener('click', async () => {
    const ok = await copyText(sql);
    toast(ok ? 'SQL скопирован' : 'Не получилось скопировать');
  });
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  showSheet(wrap);
}

function syncInviteLink() {
  const payload = { u: state.sync.url, k: state.sync.key, c: state.sync.code };
  return location.origin + location.pathname + '#s=' + base64UrlEncode(JSON.stringify(payload));
}

function openSyncInvite() {
  const link = syncInviteLink();
  const wrap = document.createElement('div');
  wrap.innerHTML = j(
    '<h2>Доступ для второй половинки</h2>',
    '<p class="sheet-sub">Отправьте ссылку — приложение само предложит подключиться к общей комнате.</p>',
    '<div class="sync-code">', esc(link), '</div>',
    '<p class="micro" style="margin-top:10px">В ссылке лежит код пары. Не публикуйте её в открытых местах.</p>',
    '<div class="sheet-actions">',
    '<button class="btn btn-primary" type="button" data-copy>Скопировать ссылку</button>',
    '<button class="btn btn-ghost" type="button" data-close>Закрыть</button>',
    '</div>'
  );
  wrap.querySelector('[data-copy]').addEventListener('click', async () => {
    const ok = await copyText(link);
    toast(ok ? 'Ссылка скопирована' : 'Не получилось скопировать');
  });
  wrap.querySelector('[data-close]').addEventListener('click', closeSheet);
  showSheet(wrap);
}

function openSyncDisconnect() {
  confirmSheet({
    title: 'Отключить синхронизацию?',
    text: 'Данные останутся на этом телефоне. Общая комната перестанет обновляться, но её содержимое в облаке сохранится.',
    confirmLabel: 'Отключить',
    onConfirm: () => {
      state.sync.enabled = false;
      state.sync.lastSyncAt = 0;
      realtimeStop();
      save();
      closeSheet();
      renderUs();
      toast('Синхронизация отключена');
    },
  });
}

function handleSyncHash() {
  const hash = location.hash;
  if (!hash.startsWith('#s=')) return;
  try {
    const payload = JSON.parse(base64UrlDecode(hash.slice(3)));
    if (!payload.u || !payload.k || !payload.c) throw new Error('bad sync link');
    history.replaceState(null, '', location.pathname + location.search);
    const wrap = document.createElement('div');
    wrap.innerHTML = j(
      '<h2>Подключить синхронизацию?</h2>',
      '<p class="sheet-sub">Вас пригласили в общую комнату. После подключения появятся общие воспоминания, даты и счётчики.</p>',
      '<div class="sync-code">', esc(payload.u), '</div>',
      '<div class="sheet-actions">',
      '<button class="btn btn-primary" type="button" data-apply>Подключить</button>',
      '<button class="btn btn-ghost" type="button" data-cancel>Не сейчас</button>',
      '</div>'
    );
    wrap.querySelector('[data-apply]').addEventListener('click', () => {
      state.sync = {
        url: String(payload.u),
        key: String(payload.k),
        code: String(payload.c).toUpperCase(),
        enabled: true,
        lastVersion: 0,
        lastSyncAt: 0,
      };
      resetRoomFolder();
      realtimeStart();
      save();
      setTimeout(() => syncPushRegistration(), 900);
      startPresence();
      closeSheet();
      toast('Подключаемся к общей комнате…');
      syncNow('invite');
    });
    wrap.querySelector('[data-cancel]').addEventListener('click', closeSheet);
    showSheet(wrap);
  } catch (error) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

window.addEventListener('online', () => {
  if (!state.sync.enabled) return;
  setSyncStatus('syncing');
  toast('Интернет вернулся — отправляем изменения');
  realtimeStart();
  touchPresence(true);
  syncNow('online');
});

window.addEventListener('offline', () => {
  if (!state.sync.enabled) return;
  setSyncStatus('offline');
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.sync.enabled) {
    touchPresence(true);
    renderChatPresence();
    realtimeStart();
    syncNow('focus');
  }
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted && state.sync.enabled) {
    touchPresence(true);
    renderChatPresence();
    realtimeStart();
    syncNow('pageshow');
  }
});

/* ---------------- boot & events ---------------- */

function showWelcome() {
  $('#onboarding').hidden = true;
  $('#welcome').hidden = false;
  $('#main').hidden = true;
  const startInput = $('#w-start');
  startInput.max = iso();
  startInput.value = '';
}

const ONBOARDING_SLIDES = [
  { emoji: '❤️', title: 'Только вы двое', text: 'Дни вместе, воспоминания, даты и сообщения — в одном тихом месте.' },
  { emoji: '📸', title: 'Всё важное рядом', text: 'Фото, видео, музыка и маленькие счётчики, которые смешно вспоминать.' },
  { emoji: '🔒', title: 'Приватно', text: 'Текст и фото шифруются. Синхронизация — только между вашими телефонами.' },
];
let onboardingIndex = 0;

function onboardingSeen() {
  try { return localStorage.getItem('dvoje.onboarded') === '1'; } catch (error) { return true; }
}

function renderOnboarding() {
  const slide = ONBOARDING_SLIDES[onboardingIndex];
  $('#onb-emoji').textContent = slide.emoji;
  $('#onb-title').textContent = slide.title;
  $('#onb-text').textContent = slide.text;
  $('#onb-dots').innerHTML = ONBOARDING_SLIDES.map((_, index) => '<i class="' + (index === onboardingIndex ? 'is-active' : '') + '"></i>').join('');
  $('#onb-next').textContent = onboardingIndex === ONBOARDING_SLIDES.length - 1 ? 'Начать' : 'Далее';
}

function showOnboarding() {
  $('#welcome').hidden = true;
  $('#main').hidden = true;
  $('#onboarding').hidden = false;
  onboardingIndex = 0;
  renderOnboarding();
}

function finishOnboarding() {
  try { localStorage.setItem('dvoje.onboarded', '1'); } catch (error) {}
  $('#onboarding').hidden = true;
  showWelcome();
}

function boot() {
  applyTheme();
  if (lockConfig && !unlocked) {
    if (lockRemembered()) {
      unlocked = true;
    } else if ($('#lock')) {
      showLock();
      return;
    } else {
      unlocked = true;
    }
  }
  if (!hasProfile()) {
    if (!onboardingSeen()) showOnboarding();
    else showWelcome();
    return;
  }
  $('#welcome').hidden = true;
  $('#main').hidden = false;
  renderAll();
}

function switchTab(tab) {
  playSound('tick');
  if (tab !== 'chat') {
    closeChatPanel();
    if (voiceRecorder || voiceStarting) cancelVoice();
  }
  $$('.tab').forEach((button) => button.classList.toggle('is-active', button.dataset.tab === tab));
  $$('.view').forEach((view) => {
    view.hidden = view.dataset.view !== tab;
  });
  window.scrollTo(0, 0);
  if (tab === 'today') renderHome();
  else if (tab === 'feed') renderFeed();
  else if (tab === 'dates') renderDates();
  else if (tab === 'chat') { touchPresence(true); renderChat(true); }
  else if (tab === 'us') renderUs();
}

function wire() {
  on('#onb-next', 'click', () => {
    if (onboardingIndex >= ONBOARDING_SLIDES.length - 1) finishOnboarding();
    else {
      onboardingIndex += 1;
      renderOnboarding();
    }
  });
  on('#onb-skip', 'click', finishOnboarding);
  $('#welcome-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const me = $('#w-me').value.trim();
    const partner = $('#w-partner').value.trim();
    const start = $('#w-start').value;
    if (!me || !partner) {
      toast('Заполните оба имени');
      return;
    }
    if (!start || start > iso()) {
      toast('Укажите дату начала');
      return;
    }
    state.me = me.slice(0, 24);
    state.partner = partner.slice(0, 24);
    state.start = start;
    state.profileUpdatedAt = Date.now();
    save();
    boot();
    toast('Ваша история началась ♥');
  });

  $$('.tab').forEach((button) => {
    button.addEventListener('click', () => switchTab(button.dataset.tab));
  });

  $('#counters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-counter]');
    if (button) bumpCounter(button.dataset.counter, button);
  });

  on('#poop-refresh', 'click', async () => {
    if (!state.sync.enabled) {
      toast('Синхронизация выключена');
      return;
    }
    toast('Обновляем счётчик…');
    await syncNow('poop');
    renderPoop();
  });
  on('#nuts-stats', 'click', openNutsStats);
  $$('[data-quarrel]').forEach((button) => {
    button.addEventListener('click', () => adjustQuarrel(Number(button.dataset.quarrel) || 0));
  });
  $$('[data-offense]').forEach((button) => {
    button.addEventListener('click', () => adjustOffense(button.dataset.offense, Number(button.dataset.delta) || 0));
  });
  $$('[data-nut]').forEach((button) => {
    button.addEventListener('click', () => adjustNut(Number(button.dataset.nut) || 0));
  });

  on('#home-more', 'click', () => {
    const sections = $$('.home-secondary');
    const collapsed = sections.some((section) => section.classList.contains('is-collapsed'));
    sections.forEach((section) => section.classList.toggle('is-collapsed', !collapsed));
    const button = $('#home-more');
    if (button) button.textContent = collapsed ? 'Свернуть настроение и счётчики' : 'Показать настроение и счётчики';
  });
  $('#compliment-next').addEventListener('click', nextCompliment);
  on('#relationship-stats', 'click', openRelationshipStats);
  on('#places-open', 'click', openPlacesMap);
  $('#question-form').addEventListener('submit', submitQuestionAnswer);
  on('#question-history', 'click', openQuestionHistory);

  on('#welcome-sync', 'click', () => openSyncSetup());

  $('#home-memories').addEventListener('click', (event) => {
    if (event.target.closest('[data-add-memory]')) {
      openMemorySheet(null);
      return;
    }
    const button = event.target.closest('[data-open-memory]');
    if (!button) return;
    const memory = state.memories.find((item) => item.id === button.dataset.openMemory);
    if (memory) openMemoryDetail(memory);
  });

  $('#feed-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-open-memory]');
    if (!button) return;
    const memory = state.memories.find((item) => item.id === button.dataset.openMemory);
    if (memory) openMemoryDetail(memory);
  });

  $('#add-memory').addEventListener('click', () => openMemorySheet(null));
  $('#add-memory-2').addEventListener('click', () => openMemorySheet(null));

  $('#add-date').addEventListener('click', () => openDateSheet(null));
  $('#add-date-2').addEventListener('click', () => openDateSheet(null));
  on('#month-prev', 'click', () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
    renderMonthCalendar();
  });
  on('#month-next', 'click', () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
    renderMonthCalendar();
  });
  on('#month-grid', 'click', (event) => {
    const cell = event.target.closest('[data-calendar-day]');
    if (cell) openCalendarDay(cell.dataset.calendarDay);
  });

  $('#anniversary').addEventListener('click', openAnniversarySheet);

  $('#dates-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-edit-date]');
    if (!button) return;
    const item = state.dates.find((entry) => entry.id === button.dataset.editDate);
    if (item) openDateSheet(item);
  });

  $('#plan-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#plan-input');
    const text = input.value.trim();
    if (!text) return;
    state.plans.push({ id: uid(), text: text.slice(0, 80), date: String($('#plan-date').value || '').trim(), done: false, updatedAt: Date.now() });
    input.value = '';
    save();
    renderUs();
  });

  $('#plans-list').addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-plan-toggle]');
    if (toggle) {
      const plan = state.plans.find((item) => item.id === toggle.dataset.planToggle);
      if (plan) {
        plan.done = !plan.done;
        plan.updatedAt = Date.now();
        save();
        renderUs();
      }
      return;
    }
    const remove = event.target.closest('[data-plan-delete]');
    if (remove) {
      const plan = state.plans.find((item) => item.id === remove.dataset.planDelete);
      if (plan) {
        plan.deleted = true;
        plan.updatedAt = Date.now();
      }
      save();
      renderUs();
    }
  });

  $('#set-me').addEventListener('change', (event) => {
    const value = event.target.value.trim().slice(0, 24);
    if (!value) {
      event.target.value = state.me;
      return;
    }
    state.me = value;
    state.profileUpdatedAt = Date.now();
    save();
    renderChrome();
    renderHome();
  });

  $('#set-partner').addEventListener('change', (event) => {
    const value = event.target.value.trim().slice(0, 24);
    if (!value) {
      event.target.value = state.partner;
      return;
    }
    state.partner = value;
    state.profileUpdatedAt = Date.now();
    save();
    renderChrome();
    renderHome();
  });

  $('#set-start').addEventListener('change', (event) => {
    const value = event.target.value;
    if (!value || value > iso()) {
      event.target.value = state.start;
      toast('Дата не может быть в будущем');
      return;
    }
    state.start = value;
    state.profileUpdatedAt = Date.now();
    save();
    renderHome();
    renderDates();
    renderUs();
  });

  $('#theme-switch').addEventListener('click', (event) => {
    const button = event.target.closest('[data-theme-value]');
    if (!button) return;
    state.theme = button.dataset.themeValue;
    save();
    applyTheme();
    $$('#theme-switch button').forEach((node) => node.classList.toggle('is-active', node === button));
  });

  $('#export-btn').addEventListener('click', exportData);
  on('#storage-cleanup', 'click', openStorageCleanup);
  on('#migrate-photos', 'click', migrateOldPhotos);
  $('#import-btn').addEventListener('click', () => $('#import-file').click());
  $('#import-file').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (file) importData(file);
  });
  $('#share-btn').addEventListener('click', shareProfile);
  $('#reset-btn').addEventListener('click', resetAll);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSheet();
  });

  $$('[data-goto]').forEach((button) => {
    button.addEventListener('click', () => switchTab(button.dataset.goto));
  });

  on('#feed-search', 'input', (event) => {
    feedQuery = event.target.value || '';
    renderFeed();
  });
  on('#filter-fav', 'click', () => {
    feedFilters.favorite = !feedFilters.favorite;
    renderFeed();
  });
  on('#filter-mood', 'change', (event) => {
    feedFilters.mood = event.target.value;
    renderFeed();
  });
  on('#filter-album', 'change', (event) => {
    feedFilters.album = event.target.value;
    renderFeed();
  });
  on('#filter-month', 'change', (event) => {
    feedFilters.month = event.target.value;
    renderFeed();
  });
  on('#filter-tag', 'change', (event) => {
    feedFilters.tag = event.target.value;
    renderFeed();
  });
  on('#albums-btn', 'click', openAlbumsSheet);
  on('#filter-clear', 'click', () => {
    feedFilters = { favorite: false, mood: '', album: '', tag: '', month: '' };
    feedQuery = '';
    const search = $('#feed-search');
    if (search) search.value = '';
    renderFeed();
  });

  on('#calendar-btn', 'click', downloadCalendar);

  on('#summary-card', 'click', (event) => {
    if (event.target.closest('[data-poster]')) sharePoster();
  });

  on('#wish-form', 'submit', (event) => {
    event.preventDefault();
    const titleInput = $('#wish-title');
    const priceInput = $('#wish-price');
    const title = titleInput ? titleInput.value.trim() : '';
    if (!title) {
      toast('Напишите желание');
      return;
    }
    const price = Math.max(0, Math.min(9999999, Number(priceInput && priceInput.value) || 0));
    state.wishes.push({ id: uid(), title: title.slice(0, 80), price, done: false, updatedAt: Date.now() });
    playSound('pop');
    if (titleInput) titleInput.value = '';
    if (priceInput) priceInput.value = '';
    save();
    renderWishes();
  });

  on('#wishes-list', 'click', (event) => {
    const toggle = event.target.closest('[data-wish-toggle]');
    if (toggle) {
      const wish = state.wishes.find((item) => item.id === toggle.dataset.wishToggle);
      if (wish) {
        wish.done = !wish.done;
        wish.updatedAt = Date.now();
        save();
        playSound('tick');
        renderWishes();
      }
      return;
    }
    const remove = event.target.closest('[data-wish-delete]');
    if (remove) {
      const wish = state.wishes.find((item) => item.id === remove.dataset.wishDelete);
      if (wish) {
        wish.deleted = true;
        wish.updatedAt = Date.now();
        save();
        playSound('delete');
        renderWishes();
      }
    }
  });

  on('#sound-btn', 'click', () => {
    state.sound = !state.sound;
    saveQuiet();
    renderUs();
    if (state.sound) {
      ensureAudio();
      playSound('sparkle');
    }
  });

  on('#pdf-btn', 'click', printBook);
  on('#role-switch', 'click', (event) => {
    const button = event.target.closest('[data-role]');
    if (!button) return;
    state.role = button.dataset.role === 'partner' ? 'partner' : 'me';
    saveQuiet();
    playSound('tick');
    renderAll();
  });

  on('#push-test', 'click', sendTestPush);
  on('#push-btn', 'click', async () => {
    if (pushEnabled()) await disablePush();
    else await enablePush();
  });

  on('#year-btn', 'click', openYearRecap);
  on('#update-btn', 'click', forceAppUpdate);
  on('#chat-search-btn', 'click', () => {
    const bar = $('#chat-search-bar');
    if (!bar) return;
    const opening = bar.hidden;
    bar.hidden = !opening;
    if (opening) $('#chat-search-input').focus();
    else {
      chatQuery = '';
      $('#chat-search-input').value = '';
      renderChat();
    }
  });
  on('#chat-search-close', 'click', () => {
    chatQuery = '';
    const input = $('#chat-search-input');
    if (input) input.value = '';
    const bar = $('#chat-search-bar');
    if (bar) bar.hidden = true;
    renderChat();
  });
  on('#chat-input', 'input', () => sendTyping());
  on('#chat-search-input', 'input', (event) => {
    chatQuery = (event.target.value || '').trim().toLowerCase();
    renderChat();
  });
  on('#chat-gallery-btn', 'click', openChatMediaGallery);
  on('#chat-list', 'click', (event) => {
    const media = event.target.closest('[data-media-message]');
    if (media) openMediaViewer(media.dataset.mediaMessage);
  });
  on('#media-close', 'click', closeMediaViewer);
  on('#media-prev', 'click', () => moveMedia(-1));
  on('#media-next', 'click', () => moveMedia(1));
  on('#media-save', 'click', saveViewerMedia);
  on('#media-delete', 'click', deleteViewerMedia);
  on('#media-caption', 'change', saveViewerCaption);
  $('#media-stage').addEventListener('touchstart', (event) => {
    mediaTouchStart = event.touches[0] ? event.touches[0].clientX : null;
  }, { passive: true });
  $('#media-stage').addEventListener('touchend', (event) => {
    if (mediaTouchStart == null) return;
    const end = event.changedTouches[0] ? event.changedTouches[0].clientX : mediaTouchStart;
    const delta = end - mediaTouchStart;
    mediaTouchStart = null;
    if (Math.abs(delta) > 45) moveMedia(delta < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('keydown', (event) => {
    if ($('#media-viewer').hidden) return;
    if (event.key === 'Escape') closeMediaViewer();
    if (event.key === 'ArrowLeft') moveMedia(-1);
    if (event.key === 'ArrowRight') moveMedia(1);
  });
  on('#chat-theme-btn', 'click', openChatThemeSheet);
  on('#chat-emoji-btn', 'click', () => openChatPanel('emoji'));
  on('#chat-sticker-btn', 'click', () => openChatPanel('stickers'));
  on('#chat-photo-btn', 'click', () => {
    closeChatPanel();
    $('#chat-photo-input').click();
  });
  $('#chat-photo-input').addEventListener('change', async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    for (const file of files) await sendChatPhoto(file);
  });
  const voiceBtn = $('#chat-voice-btn');
  if (voiceBtn) {
    voiceBtn.addEventListener('contextmenu', (event) => event.preventDefault());
    voiceBtn.addEventListener('click', () => {
      if (voiceRecorder) stopVoice();
      else startVoice();
    });
  }
  on('#chat-rec-cancel', 'click', cancelVoice);

  on('#idea-next', 'click', nextDateIdea);
  on('#massage-open', 'click', openMassageSheet);
  on('#jar-open', 'click', openJarSheet);
  $('#chat-form').addEventListener('submit', sendChat);
  on('#chat-reply-cancel', 'click', clearChatReply);
  on('#chat-list', 'click', (event) => {
    const button = event.target.closest('[data-chat-actions]');
    if (!button) return;
    const message = (state.messages || []).find((item) => item.id === button.dataset.chatActions);
    if (message) openChatMessageActions(message);
  });

  on('#miss-btn', 'click', (event) => sendMiss(event.currentTarget));
  on('#fart-btn', 'click', (event) => sendFart(event.currentTarget));

  on('#pickme', 'click', toggleKawaii);
  on('#poop-add', 'click', (event) => addPoop(event.currentTarget));

  on('#lock-btn', 'click', openLockSheet);
  on('#lock-submit', 'click', tryUnlock);
  on('#lock-input', 'keydown', (event) => {
    if (event.key === 'Enter') tryUnlock();
  });

  on('#checkin-moods', 'click', (event) => {
    const button = event.target.closest('[data-checkin]');
    if (!button) return;
    state.checkins = state.checkins || {};
    state.checkins[state.deviceId] = { date: iso(), mood: button.dataset.checkin };
    if (!Array.isArray(state.checkinLog)) state.checkinLog = [];
    const logId = iso() + ':' + state.deviceId;
    const logEntry = state.checkinLog.find((item) => item.id === logId);
    if (logEntry) {
      logEntry.mood = button.dataset.checkin;
      logEntry.updatedAt = Date.now();
    } else {
      state.checkinLog.push({
        id: logId,
        date: iso(),
        device: state.deviceId,
        mood: button.dataset.checkin,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    save();
    playSound('pop');
    renderCheckin();
  });

  on('#flashback', 'click', () => {
    const memories = thisDayMemories();
    if (memories.length === 1) openMemoryDetail(memories[0]);
    else if (memories.length > 1) openThisDaySheet(memories);
  });

  on('#accent-switch', 'click', (event) => {
    const button = event.target.closest('[data-accent-value]');
    if (!button) return;
    state.accent = button.dataset.accentValue;
    save();
    applyTheme();
    $$('#accent-switch button').forEach((node) => node.classList.toggle('is-active', node === button));
  });

  on('#sync-body', 'click', (event) => {
    const button = event.target.closest('[data-sync]');
    if (!button) return;
    const action = button.dataset.sync;
    if (action === 'setup') openSyncSetup();
    else if (action === 'now') {
      toast('Синхронизируем…');
      syncNow('manual');
    } else if (action === 'diagnostics') openSyncDiagnostics();
    else if (action === 'invite') openSyncInvite();
    else if (action === 'help') openSyncHelp();
    else if (action === 'off') openSyncDisconnect();
  });
}

document.addEventListener('pointerdown', () => ensureAudio(), { once: true, passive: true });
document.addEventListener('keydown', () => ensureAudio(), { once: true });

applyTheme();
wire();
ensureCheckinLog();
boot();
handleProfileHash();
handleSyncHash();
startSyncPolling();
if (state.sync.enabled) {
  realtimeStart();
  setTimeout(() => syncNow('boot'), 600);
  startPresence();
}
setTimeout(() => syncPushRegistration(), 1500);

setInterval(() => {
  if (document.visibilityState === 'visible') renderPoop();
}, 60000);

if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      registration.update().catch(() => {});
      setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    } catch (error) {}
  });
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  navigator.serviceWorker.addEventListener('message', (event) => {
    const data = event.data || {};
    if (data.type === 'dvoje-push' && data.kind === 'fart' && state.sound) playSound('fart');
  });
}
