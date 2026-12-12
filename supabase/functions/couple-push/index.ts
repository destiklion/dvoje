import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const VAPID_PUBLIC = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
const VAPID_PRIVATE = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';

webpush.setVapidDetails('mailto:dvoje@example.com', VAPID_PUBLIC, VAPID_PRIVATE);
const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

async function sendToRoom(code: string, from: string | null, title: string, body: string, kind = 'miss') {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('device, subscription')
    .eq('code', code);
  if (error) throw error;
  const targets = (data ?? []).filter((row: any) => !from || row.device !== from);
  const payload = JSON.stringify({ title, body, kind });
  const results = await Promise.allSettled(
    targets.map((row: any) => webpush.sendNotification(row.subscription, payload))
  );
  return { total: targets.length, ok: results.filter((r) => r.status === 'fulfilled').length };
}

async function sendReminders() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const plus1 = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
  const plus3 = new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('push_reminders')
    .select('code, device, title, date, last_sent')
    .in('date', [today, plus1, plus3]);
  if (error) throw error;
  let sent = 0;
  const handled = new Set<string>();
  for (const row of data ?? []) {
    if (row.last_sent === today) continue;
    const key = row.code + '|' + row.title + '|' + row.date;
    if (handled.has(key)) continue;
    handled.add(key);
    const prefix = row.date === today ? 'Сегодня: ' : row.date === plus1 ? 'Завтра: ' : 'Через 3 дня: ';
    await sendToRoom(row.code, null, 'Важная дата', prefix + row.title, 'remind');
    await supabase
      .from('push_reminders')
      .update({ last_sent: today })
      .eq('code', row.code)
      .eq('title', row.title)
      .eq('date', row.date);
    sent += 1;
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: cors });
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  try {
    if (body.action === 'remind') {
      const auth = req.headers.get('authorization') ?? '';
      if (!SERVICE_KEY || auth !== 'Bearer ' + SERVICE_KEY) {
        return Response.json({ error: 'forbidden' }, { status: 403, headers: cors });
      }
      const sent = await sendReminders();
      return Response.json({ ok: true, sent }, { headers: cors });
    }
    const code = String(body.code ?? '');
    if (!code) return Response.json({ error: 'code required' }, { status: 400, headers: cors });
    const from = body.kind === 'test' ? null : body.from ? String(body.from) : null;
    const who = body.name ? String(body.name) : 'Вторая половинка';
    const kind = body.kind === 'fart' ? 'fart'
      : body.kind === 'chat' ? 'chat'
        : body.kind === 'reaction' ? 'reaction'
          : body.kind === 'question' ? 'question'
            : body.kind === 'test' ? 'test'
              : 'miss';
    const title = kind === 'fart' ? 'Пук 💨'
      : kind === 'chat' ? '💬 ' + who
        : kind === 'reaction' ? '❤️ Реакция'
          : kind === 'question' ? '💬 Ответ на вопрос дня'
            : kind === 'test' ? 'Проверка уведомлений'
              : 'Скучаю 💖';
    const text = kind === 'fart'
      ? who + ': пук 💨'
      : kind === 'chat'
        ? String(body.text || 'Новое сообщение').slice(0, 120)
        : kind === 'reaction'
          ? who + ': ' + String(body.text || '❤️') + ' на сообщение'
          : kind === 'question'
            ? who + ': ' + String(body.text || 'Ответил(а) на вопрос дня').slice(0, 120)
            : kind === 'test'
              ? 'Всё работает 💌'
              : who + ' скучает по тебе';
    const result = await sendToRoom(code, from, title, text, kind);
    return Response.json({ ok: true, ...result }, { headers: cors });
  } catch (error) {
    const message = error instanceof Error ? error.message : JSON.stringify(error);
    return Response.json({ error: message }, { status: 500, headers: cors });
  }
});
