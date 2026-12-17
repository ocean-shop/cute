import { BULK_PRICE, GIFT_DISCOUNT, OLD_PRICE, PRICE } from './config';

export interface Pricing {
  /** Ціна за одиницю для розрахунку суми */
  unit: number;
  /** Сума без подарунка: ціна за одиницю × кількість */
  subtotal: number;
  /** Закреслена сума: стара ціна × кількість */
  oldTotal: number;
  /** Знижка-подарунок від ялинки, грн */
  giftSum: number;
  /** Сума замовлення (показуємо великим шрифтом) */
  total: number;
  /** Відсоток на бейджі: сума замовлення відносно закресленої суми */
  discountPct: number;
}

/** Від 2 шт — оптова ціна за одиницю, подарунок −50 грн від суми. */
export function calcPricing(qty: number, gift: boolean): Pricing {
  const unit = qty >= 2 ? BULK_PRICE : PRICE;
  const subtotal = unit * qty;
  const oldTotal = OLD_PRICE * qty;
  const giftSum = gift && subtotal > GIFT_DISCOUNT ? GIFT_DISCOUNT : 0;
  const total = subtotal - giftSum;
  const discountPct = oldTotal > total && total > 0 ? Math.round((1 - total / oldTotal) * 100) : 0;
  return { unit, subtotal, oldTotal, giftSum, total, discountPct };
}

export const uah = (n: number) => `${n} грн`;
