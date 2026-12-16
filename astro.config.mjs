// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';
import preact from '@astrojs/preact';

export default defineConfig({
  site: 'https://oceanmarket.com.ua',
  output: 'static',
  adapter: node({ mode: 'standalone', bodySizeLimit: 32 * 1024 }),
  integrations: [preact()],
  server: { host: true },
  build: { inlineStylesheets: 'auto' },
  image: { responsiveStyles: false },
  env: {
    schema: {
      // Секрети читаються під час роботи сервера (з .env локально або зі змінних Railway)
      TELEGRAM_BOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      TELEGRAM_CHAT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      TELEGRAM_API_URL: envField.string({ context: 'server', access: 'secret', optional: true })
    }
  }
});
