import { useEffect, useRef, useState } from 'preact/hooks';
import treeImg from '../../assets/tree.webp';
import snow1 from '../../assets/snow-1.png';
import snow2 from '../../assets/snow-2.png';
import { TREE_FLAKES } from '../../lib/flakes';
import { purr, startSnowAll } from '../../lib/store';
import { TreeStar } from './Sparkle';

/** Верхня ялинка в шапці: трусіння, вибух сніжинок, звук і сніг на весь екран. */
export default function TreeButton() {
  const [shakeK, setShakeK] = useState(0);
  const [burst, setBurst] = useState(0);
  const [snowOn, setSnowOn] = useState(false);
  const snowTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(snowTimer.current), []);

  const letItSnow = () => {
    purr();
    setShakeK((k) => k + 1);
    setBurst((b) => b + 1);
    setSnowOn(true);
    clearTimeout(snowTimer.current);
    snowTimer.current = setTimeout(() => setSnowOn(false), 4000);
    startSnowAll();
  };

  const treeAnim = shakeK ? `${shakeK % 2 ? 'mm-shake-a' : 'mm-shake-b'} 0.7s ease-in-out` : 'none';
  const set = burst % 2 ? 'b' : 'a';

  return (
    <button type="button" class="mm-tree-btn mm-tree-btn--top" onClick={letItSnow} aria-label="Ялинка: запустити сніжинки">
      <span class="mm-tree" style={{ animation: treeAnim }}>
        <img class="mm-tree-img" src={treeImg.src} width={treeImg.width} height={treeImg.height} alt="" />
        <TreeStar />
      </span>
      <span class="mm-flake-origin" aria-hidden="true">
        {snowOn &&
          TREE_FLAKES.map((f, i) => (
            <span
              key={`${burst}-${i}`}
              class="mm-flake"
              style={{
                left: `${-f.size / 2}px`,
                top: `${-f.size / 2}px`,
                animation: `mm-fl-${set}-${i} ${f.dur} cubic-bezier(0.2, 0.7, 0.3, 1) ${f.delay} both`
              }}
            >
              <img src={f.alt ? snow2.src : snow1.src} alt="" style={{ width: `${f.size}px`, height: `${f.size}px` }} />
            </span>
          ))}
      </span>
    </button>
  );
}
