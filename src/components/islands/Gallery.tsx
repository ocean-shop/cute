import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { COLORS, colorName } from '../../lib/config';
import { $color } from '../../lib/store';

interface Props {
  count: number;
  /** Слайди (<picture> з Astro) */
  children?: ComponentChildren;
}

const GAP = 16;

/** Галерея з гортанням, крапками і вибором кольору, що перемотує до потрібного фото. */
export default function Gallery({ count, children }: Props) {
  const color = useStore($color);
  const [slide, setSlide] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  const onScroll = (e: Event) => {
    const el = e.currentTarget as HTMLDivElement;
    const i = Math.round(el.scrollLeft / (el.clientWidth + GAP));
    if (i !== slide) setSlide(i);
  };

  const pick = (key: (typeof COLORS)[number]['key'], target: number) => {
    $color.set(key);
    const el = galleryRef.current;
    el?.scrollTo({ left: target * (el.clientWidth + GAP), behavior: 'smooth' });
  };

  return (
    <>
      <div class="mm-gallery-wrap">
        <div
          id="mm-gallery"
          ref={galleryRef}
          class="mm-gallery"
          role="region"
          aria-label="Фото товару, гортайте вбік"
          tabIndex={0}
          onScroll={onScroll}
        >
          {children}
        </div>
        <div class="mm-dots" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} style={{ width: i === slide ? '28px' : '8px', background: i === slide ? 'var(--accent)' : '#E3CDBA' }} />
          ))}
        </div>
      </div>
      <div class="mm-colors">
        <span class="mm-colors-label">
          Колір: <strong>{colorName(color)}</strong>
        </span>
        <div class="mm-colors-group" role="group" aria-label="Вибір кольору">
          {COLORS.map((c) => (
            <button
              key={c.key}
              type="button"
              class="mm-color-btn"
              aria-pressed={c.key === color}
              onClick={() => pick(c.key, c.slide)}
            >
              <span class="mm-color-swatch" style={{ background: c.hex }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
