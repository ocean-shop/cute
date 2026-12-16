import { BULK_PRICE, GIFT_DISCOUNT, OLD_PRICE, PRICE } from './config';

export interface Pricing {
  /** Ціна за одиницю для розрахунку суми */
  unit: number;
  /** Ціна, яку показуємо великим шрифтом */
  displayPrice: number;
  /** Знижка-подарунок від ялинки, грн */
  giftSum: number;
  /** Сума замовлення */
  total: number;
  /** Відсоток на бейджі відносно старої ціни */
  discountPct: number;
}

/** Та сама логіка, що й у дизайні (renderVals): від 2 шт — оптова ціна, подарунок −50 грн від суми. */
export function calcPricing(qty: number, gift: boolean): Pricing {
  const bulk = qty >= 2;
  const giftSum = gift && PRICE > GIFT_DISCOUNT ? GIFT_DISCOUNT : 0;
  const unit = bulk ? BULK_PRICE : PRICE;
  const displayPrice = bulk ? BULK_PRICE : PRICE - giftSum;
  const total = Math.max(unit * qty - giftSum, 0);
  const discountPct =
    OLD_PRICE > displayPrice && displayPrice > 0 ? Math.round((1 - displayPrice / OLD_PRICE) * 100) : 0;
  return { unit, displayPrice, giftSum, total, discountPct };
}

export const uah = (n: number) => `${n} грн`;
