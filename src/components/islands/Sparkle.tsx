/** Зірка на верхівці ялинки: сяйво + іскра, що обертається. */
export function TreeStar() {
  return (
    <>
      <span class="mm-star mm-star-glow" aria-hidden="true" />
      <span class="mm-star mm-star-spark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="100%" height="100%">
          <path d="M20 0 L22.2 17.8 L40 20 L22.2 22.2 L20 40 L17.8 22.2 L0 20 L17.8 17.8 Z" fill="#FFFBE6" opacity="0.95" />
          <path d="M20 8 L21 19 L32 20 L21 21 L20 32 L19 21 L8 20 L19 19 Z" fill="#FFFFFF" transform="rotate(45 20 20)" opacity="0.8" />
        </svg>
      </span>
    </>
  );
}
