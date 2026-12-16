import type { APIRoute } from 'astro';
import { PRODUCT_NAME, colorName } from '../../lib/config';
import { orderSchema } from '../../lib/order-schema';
import { calcPricing, uah } from '../../lib/pricing';
import { escapeHtml, sendTelegram } from '../../lib/telegram';

export const prerender = false;

/* ---------- Простий rate limit у пам'яті (один інстанс на Railway) ---------- */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return false;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

function utmLines(page: string): string[] {
  try {
    const url = new URL(page);
    const lines: string[] = [];
    for (const [k, v] of url.searchParams) {
      if (/^(utm_|fbclid$|gclid$)/.test(k)) lines.push(`${k}: ${v}`);
    }
    return lines;
  } catch {
    return [];
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Railway передає реальну IP клієнта в X-Real-IP
  const ip = (
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0] ??
    clientAddress ??
    'unknown'
  ).trim();

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json(400, { ok: false, error: 'bad_json' });
  }

  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) {
    return json(400, {
      ok: false,
      error: 'validation',
      fields: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    });
  }
  const o = parsed.data;

  // Honeypot: відповідаємо успіхом, але нічого не надсилаємо
  if (o.website) return json(200, { ok: true });

  if (rateLimited(ip)) return json(429, { ok: false, error: 'too_many_requests' });

  // Ціну рахуємо на сервері — клієнтській сумі не довіряємо
  const p = calcPricing(o.qty, o.gift);
  const time = new Intl.DateTimeFormat('uk-UA', {
    timeZone: 'Europe/Kyiv',
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date());

  const lines = [
    '🛒 <b>Нове замовлення</b>',
    '',
    `<b>Товар:</b> ${escapeHtml(PRODUCT_NAME)}`,
    `<b>Колір:</b> ${escapeHtml(colorName(o.color))}`,
    `<b>Кількість:</b> ${o.qty} шт × ${uah(p.unit)}`,
    ...(p.giftSum > 0 ? [`<b>Подарунок від ялинки:</b> −${uah(p.giftSum)}`] : []),
    `<b>Сума:</b> ${uah(p.total)}`,
    '',
    `<b>ПІБ:</b> ${escapeHtml(o.name)}`,
    `<b>Телефон:</b> ${o.phone}`,
    '',
    `🕒 ${time}`
  ];
  const utm = utmLines(o.page);
  if (utm.length) lines.push('', '<b>Джерело:</b>', ...utm.map(escapeHtml));

  try {
    await sendTelegram(lines.join('\n'));
  } catch (err) {
    console.error('[order] Telegram error:', err instanceof Error ? err.message : err);
    return json(502, { ok: false, error: 'telegram_failed' });
  }

  return json(200, { ok: true });
};
