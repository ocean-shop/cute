import { z } from 'zod';
import { COLOR_KEYS, MAX_QTY, MIN_QTY } from './config';
import { normalizeUaPhone } from './phone';

export const orderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Вкажіть прізвище та імʼя')
    .max(120, 'Занадто довге імʼя'),
  phone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const n = normalizeUaPhone(v);
      if (!n) {
        ctx.addIssue({ code: 'custom', message: 'Введіть повний номер телефону' });
        return z.NEVER;
      }
      return n;
    }),
  color: z.enum(COLOR_KEYS),
  qty: z.coerce.number().int().min(MIN_QTY).max(MAX_QTY),
  gift: z.boolean().default(false),
  /** honeypot: людина це поле не бачить */
  website: z.string().max(500).optional().default(''),
  page: z.string().max(2000).optional().default('')
});

export type OrderInput = z.input<typeof orderSchema>;
export type Order = z.output<typeof orderSchema>;
