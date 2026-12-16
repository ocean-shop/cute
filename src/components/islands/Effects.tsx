import { useStore } from '@nanostores/preact';
import snow1 from '../../assets/snow-1.png';
import snow2 from '../../assets/snow-2.png';
import { ALL_FLAKES } from '../../lib/flakes';
import { $giftFly, $snowAll } from '../../lib/store';

/** Глобальні ефекти: сніг на весь екран і «−50 грн», що летить від ялинки до ціни. */
export default function Effects() {
  const snow = useStore($snowAll);
  const fly = useStore($giftFly);

  return (
    <>
      {fly && (
        <span
          key={fly.k}
          class="mm-flake mm-giftfly"
          aria-hidden="true"
          style={{
            '--fx': `${fly.fx}px`,
            '--fy': `${fly.fy}px`,
            '--tx': `${fly.tx}px`,
            '--ty': `${fly.ty}px`,
            animation: `${fly.k % 2 ? 'mm-giftfly-b' : 'mm-giftfly-a'} 2.2s cubic-bezier(0.45, 0, 0.3, 1) both`
          }}
        >
          −50 грн
        </span>
      )}
      {snow.on && (
        <div class="mm-snowall" aria-hidden="true" style={{ opacity: snow.fading ? 0 : 1 }}>
          {ALL_FLAKES.map((f, i) => (
            <span
              key={i}
              style={{ left: f.left, '--dx': f.dx, animation: `mm-fall ${f.dur} linear ${f.delay} infinite` }}
            >
              <img src={f.alt ? snow2.src : snow1.src} alt="" style={{ width: `${f.px}px`, height: `${f.px}px` }} />
            </span>
          ))}
        </div>
      )}
    </>
  );
}
