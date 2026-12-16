import { atom } from 'nanostores';
import { PRICE, GIFT_DISCOUNT, type ColorKey } from './config';

/* ---------- Спільний стан між островами ---------- */

export const $qty = atom(1);
export const $color = atom<ColorKey>('black');
/** Подарунок −50 грн отримано */
export const $gift = atom(false);
/** Ялинку вже трусили (ховає напис «Потруси мене!») */
export const $giving = atom(false);
/** Поточне число під час відліку ціни (0 — показуємо розраховану ціну) */
export const $countN = atom(0);
/** Спалах ціни: k чергує дві однакові анімації, щоб перезапускати її */
export const $flash = atom({ k: 0, on: false });
/** Сніг на весь екран */
export const $snowAll = atom({ on: false, fading: false });
/** «−50 грн», що летить від ялинки до ціни; координати відносно #mm-root */
export const $giftFly = atom<null | { k: number; fx: number; fy: number; tx: number; ty: number }>(null);

/* ---------- Звук ---------- */

let purrEl: HTMLAudioElement | null = null;
export function purr() {
  try {
    if (!purrEl) {
      purrEl = new Audio('/audio/purr.mp4');
      purrEl.preload = 'auto';
      purrEl.volume = 0.9;
    }
    purrEl.pause();
    purrEl.currentTime = 0;
    purrEl.play()?.catch(() => {});
  } catch {
    /* звук не критичний */
  }
}

/* ---------- Ефекти ---------- */

let flashTimer: ReturnType<typeof setTimeout> | undefined;
export function flashPrice() {
  $flash.set({ k: $flash.get().k + 1, on: true });
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => $flash.set({ ...$flash.get(), on: false }), 1500);
}

let snowFadeTimer: ReturnType<typeof setTimeout> | undefined;
let snowEndTimer: ReturnType<typeof setTimeout> | undefined;
export function startSnowAll() {
  $snowAll.set({ on: true, fading: false });
  clearTimeout(snowFadeTimer);
  clearTimeout(snowEndTimer);
  snowFadeTimer = setTimeout(() => $snowAll.set({ on: true, fading: true }), 6500);
  snowEndTimer = setTimeout(() => $snowAll.set({ on: false, fading: false }), 7600);
}

let giftGiven = false;
let flyKey = 0;
let flyTimer: ReturnType<typeof setTimeout> | undefined;
let giftTimer: ReturnType<typeof setTimeout> | undefined;
let countTimer: ReturnType<typeof setInterval> | undefined;

/**
 * Нижня ялинка (над формою). Перший раз дарує −50 грн:
 * подарунок летить до ціни, ціна відлічується вниз і спалахує.
 * Наступні рази — сніг на весь екран.
 * @returns true, якщо це був перший (подарунковий) струс
 */
export function shakeLowerTree(treeEl: HTMLElement | null): boolean {
  purr();
  if (giftGiven) {
    startSnowAll();
    return false;
  }
  giftGiven = true;
  $giving.set(true);

  const root = document.getElementById('mm-root');
  const price = document.getElementById('mm-price-num');
  const rootR = root?.getBoundingClientRect();
  const treeR = treeEl?.getBoundingClientRect();
  const priceR = price?.getBoundingClientRect();
  if (rootR && treeR && priceR) {
    flyKey += 1;
    $giftFly.set({
      k: flyKey,
      fx: Math.round(treeR.left + treeR.width / 2 - rootR.left),
      fy: Math.round(treeR.top + treeR.height * 0.75 - rootR.top),
      tx: Math.round(priceR.left + priceR.width / 2 - rootR.left),
      ty: Math.round(priceR.top + priceR.height / 2 - rootR.top)
    });
  }
  try {
    navigator.vibrate?.([90, 60, 140]);
  } catch {
    /* ignore */
  }
  clearTimeout(flyTimer);
  flyTimer = setTimeout(() => $giftFly.set(null), 2300);

  clearTimeout(giftTimer);
  giftTimer = setTimeout(() => {
    const single = $qty.get() < 2;
    const from = single ? PRICE : 0;
    const to = from > GIFT_DISCOUNT ? from - GIFT_DISCOUNT : from;
    let n = from;
    $gift.set(true);
    $countN.set(n);
    flashPrice();
    clearInterval(countTimer);
    countTimer = setInterval(() => {
      n -= 5;
      if (n <= to) {
        clearInterval(countTimer);
        $countN.set(0);
      } else {
        $countN.set(n);
      }
    }, 160);
  }, 2150);

  return true;
}

export function setQty(next: number) {
  const prev = $qty.get();
  if (next === prev) return;
  $qty.set(next);
  // спалах при переході між роздрібною та оптовою ціною
  if ((prev === 1 && next === 2) || (prev === 2 && next === 1)) flashPrice();
}
