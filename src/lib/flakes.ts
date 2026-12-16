/** Детерміновані «випадкові» параметри сніжинок — ті самі формули, що в дизайні. */

const rnd = (i: number, n: number) => {
  const x = Math.sin((i + 1) * n) * 10000;
  return x - Math.floor(x);
};

/** Сніг на весь екран: 44 сніжинки */
export const ALL_FLAKES = Array.from({ length: 44 }, (_, i) => ({
  alt: i % 2 === 1,
  left: (rnd(i, 12.9) * 100).toFixed(1) + '%',
  px: Math.round(16 + rnd(i, 78.2) * 18),
  dx: Math.round((rnd(i, 3.7) - 0.5) * 120) + 'px',
  dur: (6.5 + rnd(i, 45.1) * 4).toFixed(2) + 's',
  delay: (-rnd(i, 9.3) * 10).toFixed(2) + 's'
}));

/** Вибух біля верхньої ялинки: 14 сніжинок з власними keyframes mm-fl-{a|b}-{i} */
export const TREE_FLAKES = Array.from({ length: 14 }, (_, i) => {
  const size = [22, 28, 18, 30, 24][i % 5]!;
  return {
    alt: i % 2 === 1,
    size,
    dur: (2.8 + (i % 4) * 0.25).toFixed(2) + 's',
    delay: ((i % 5) * 0.04).toFixed(2) + 's'
  };
});

/** Вибух біля нижньої ялинки: 18 сніжинок по колу */
export const BURST_FLAKES = Array.from({ length: 18 }, (_, i) => {
  const size = [20, 26, 16, 28, 22, 30][i % 6]!;
  const ang = (i / 18) * Math.PI * 2 + (rnd(i, 7.1) - 0.5) * 0.35;
  const dist = 70 + rnd(i, 31.7) * 80;
  return {
    alt: i % 2 === 1,
    size,
    bx: Math.round(Math.cos(ang) * dist) + 'px',
    by: Math.round(Math.sin(ang) * dist + 30) + 'px',
    br: Math.round((rnd(i, 5.3) - 0.5) * 540) + 'deg',
    dur: (2.1 + rnd(i, 2.9) * 0.9).toFixed(2) + 's',
    delay: (rnd(i, 4.4) * 0.12).toFixed(2) + 's'
  };
});
