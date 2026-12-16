/** Одне джерело правди для контенту, цін і контактів. Використовується і в браузері, і на сервері. */

export const BRAND = 'CUTE.OCEANMARKET.COM.UA';
export const PRODUCT_NAME = 'Акумуляторний ліхтар-павербанк Almina 2606L';

export const PHONE_DISPLAY = '+380 77 350 10 10';
export const PHONE_E164 = '+380773501010';

export const PRICE = 850;
export const OLD_PRICE = 1250;
export const BULK_PRICE = 750; // від 2 шт
export const GIFT_DISCOUNT = 50; // «−50 грн» від ялинки
export const MIN_QTY = 1;
export const MAX_QTY = 10;

export const COLORS = [
  { key: 'black', name: 'Чорний', hex: '#1F1A17', slide: 0 },
  { key: 'white', name: 'Білий', hex: '#FFFFFF', slide: 8 },
  { key: 'red', name: 'Червоний', hex: '#B3262E', slide: 10 },
  { key: 'blue', name: 'Синій', hex: '#2F5DA8', slide: 12 }
] as const;

export type ColorKey = (typeof COLORS)[number]['key'];
export const COLOR_KEYS = COLORS.map((c) => c.key) as [ColorKey, ...ColorKey[]];

export const colorName = (key: ColorKey) => (COLORS.find((c) => c.key === key) ?? COLORS[0]).name;

export const TICKER_TEXT =
  'Зробивши покупку, ви автоматично робите добру справу. Адже 10% від сплаченої вами суми йде на закупівлю дронів для ЗСУ.';

export const ACCENT = '#EE8B4A';
