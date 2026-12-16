/**
 * Приводить український номер до формату +380XXXXXXXXX.
 * Приймає: +380 77 350 10 10, 380773501010, 0773501010, (077) 350-10-10.
 * Повертає null, якщо номер неповний або не український.
 */
export function normalizeUaPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  let national: string | null = null;
  if (digits.length === 12 && digits.startsWith('380')) national = digits.slice(3);
  else if (digits.length === 10 && digits.startsWith('0')) national = digits.slice(1);
  else if (digits.length === 9) national = digits;
  if (!national || national.startsWith('0')) return null;
  return `+380${national}`;
}
