const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8770/';
const SYNC_URL = process.env.SUPABASE_URL || '';
const SYNC_KEY = process.env.SUPABASE_KEY || '';
const hasSync = Boolean(SYNC_URL && SYNC_KEY);

function seed(deviceId, extra = {}) {
  return {
    version: 1, me: 'Влад', partner: 'Настя', start: '2024-03-14', theme: 'light', accent: 'rose',
    kawaii: false, sound: false, role: 'me', deviceId, chatTheme: 'default', chatSeenAt: 0,
    profileUpdatedAt: 1, counters: {}, checkins: {}, poops: {}, wishes: [], memories: [], messages: [],
    jar: { goal: 0, goalUpdatedAt: 0, entries: [] }, quarrels: {},
    offenses: { me: {}, partner: {} }, counterRevisions: { quarrels: {}, offenses: { me: {}, partner: {} } },
    nuts: [], lastSeen: {}, lastRead: {}, versions: {}, answers: [], checkinLog: [], places: [],
    dates: [], plans: [], day: { date: '', compliment: 0 },
    sync: { url: SYNC_URL, key: SYNC_KEY, code: '', enabled: false, lastVersion: 0, lastSyncAt: 0 },
    createdAt: Date.now(), ...extra,
  };
}

async function context(browser, state) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU',
  });
  await ctx.addInitScript((value) => localStorage.setItem('dvoje.v1', JSON.stringify(value)), state);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return { ctx, page, errors };
}

async function localSmoke(browser) {
  const { ctx, page, errors } = await context(browser, seed('smoke'));
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  for (const tab of ['today', 'feed', 'dates', 'chat', 'us']) {
    await page.click('.tab[data-tab=' + tab + ']');
    await page.waitForTimeout(150);
  }
  if (errors.length) throw new Error('local smoke console: ' + errors.join('; '));
  await ctx.close();
  console.log('ok  local smoke');
}

async function syncContexts(browser, stateFor) {
  const a = await context(browser, stateFor('regA'));
  await a.page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await a.page.waitForTimeout(1200);
  const b = await context(browser, stateFor('regB'));
  await b.page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await b.page.waitForTimeout(1500);
  return { a, b };
}

async function counterSync(browser) {
  if (!hasSync) return;
  const code = 'REG-CNT-' + Date.now();
  const sync = { url: SYNC_URL, key: SYNC_KEY, code, enabled: true, lastVersion: 0, lastSyncAt: 0 };
  const { a, b } = await syncContexts(browser, (deviceId) => seed(deviceId, {
    sync,
    offenses: { me: deviceId === 'regA' ? { regA: 29 } : {}, partner: {} },
    counterRevisions: { quarrels: {}, offenses: { me: deviceId === 'regA' ? { regA: 1 } : {}, partner: {} } },
  }));
  await a.page.click('#home-more');
  await b.page.click('#home-more');
  await a.page.waitForTimeout(300);
  if ((await a.page.textContent('#offense-me-count')) !== '29') throw new Error('counter did not sync to 29');
  await a.page.locator('[data-offense="me"][data-delta="-1"]').click();
  await a.page.waitForTimeout(5000);
  const afterA = await a.page.textContent('#offense-me-count');
  const afterB = await b.page.textContent('#offense-me-count');
  if (afterA !== '28' || afterB !== '28') throw new Error('decrement resurrected: ' + afterA + '/' + afterB);
  await a.ctx.close(); await b.ctx.close();
  console.log('ok  counter decrement survives sync');
}

async function scrollSync(browser) {
  if (!hasSync) return;
  const code = 'REG-SCR-' + Date.now();
  const sync = { url: SYNC_URL, key: SYNC_KEY, code, enabled: true, lastVersion: 0, lastSyncAt: 0 };
  const messages = Array.from({ length: 60 }, (_, index) => ({
    id: 'scroll-' + index, type: 'text', text: 'Сообщение ' + index,
    device: index % 2 ? 'other' : 'regA', createdAt: 1000 + index, updatedAt: 1000 + index,
  }));
  const { a, b } = await syncContexts(browser, (deviceId) => seed(deviceId, {
    sync, messages: deviceId === 'regA' ? messages : [],
  }));
  await a.page.click('.tab[data-tab=chat]');
  await a.page.waitForTimeout(500);
  await a.page.evaluate(() => window.scrollTo(0, 0));
  const before = await a.page.evaluate(() => window.scrollY);
  await b.page.click('.tab[data-tab=chat]');
  await b.page.fill('#chat-input', 'Новое');
  await b.page.click('#chat-form button[type=submit]');
  await a.page.waitForTimeout(3500);
  const after = await a.page.evaluate(() => window.scrollY);
  if (before === 0 && after !== 0) throw new Error('chat jumped from top to ' + after);
  await a.ctx.close(); await b.ctx.close();
  console.log('ok  chat keeps scroll when new message arrives');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await localSmoke(browser);
    await counterSync(browser);
    await scrollSync(browser);
    if (!hasSync) console.log('skip sync tests: set SUPABASE_URL and SUPABASE_KEY');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
