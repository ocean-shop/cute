import { TELEGRAM_API_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from 'astro:env/server';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export { escapeHtml };

/**
 * Надсилає HTML-повідомлення в усі чати з TELEGRAM_CHAT_ID (через кому).
 * Кидає помилку, якщо жоден чат не отримав повідомлення.
 */
export async function sendTelegram(html: string): Promise<void> {
  const token = TELEGRAM_BOT_TOKEN;
  // Можна підмінити для локальних тестів; у продакшні не задавати
  const apiBase = (TELEGRAM_API_URL || 'https://api.telegram.org').replace(/\/+$/, '');
  const chatIds = (TELEGRAM_CHAT_ID ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    throw new Error('TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задано');
  }

  const results = await Promise.allSettled(
    chatIds.map(async (chatId) => {
      const res = await fetch(`${apiBase}/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: html,
          parse_mode: 'HTML',
          link_preview_options: { is_disabled: true }
        }),
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Telegram ${res.status} для чату ${chatId}: ${body.slice(0, 300)}`);
      }
    })
  );

  const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
  for (const f of failed) console.error('[telegram]', f.reason instanceof Error ? f.reason.message : f.reason);
  if (failed.length === results.length) throw new Error('Не вдалося надіслати в жоден чат Telegram');
}
