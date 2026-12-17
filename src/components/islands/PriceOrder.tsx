import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import treeImg from '../../assets/tree.webp';
import snow1 from '../../assets/snow-1.png';
import snow2 from '../../assets/snow-2.png';
import { BULK_PRICE, MAX_QTY, MIN_QTY, PHONE_DISPLAY, PHONE_E164 } from '../../lib/config';
import { BURST_FLAKES } from '../../lib/flakes';
import { normalizeUaPhone } from '../../lib/phone';
import { calcPricing, uah } from '../../lib/pricing';
import { $color, $countN, $flash, $gift, $giving, $qty, setQty, shakeLowerTree } from '../../lib/store';
import { TreeStar } from './Sparkle';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const SIGN_LETTERS = 'Потруси мене!'.split('').map((ch, i) => ({
  ch,
  anim: `mm-letter ${(0.32 + (i % 3) * 0.07).toFixed(2)}s linear ${(-i * 0.09).toFixed(2)}s infinite`
}));

export default function PriceOrder() {
  const qty = useStore($qty);
  const color = useStore($color);
  const gift = useStore($gift);
  const giving = useStore($giving);
  const countN = useStore($countN);
  const flash = useStore($flash);

  const [formK, setFormK] = useState(0);
  const [formShake, setFormShake] = useState(false);
  const [formSnowOn, setFormSnowOn] = useState(false);
  const [sending, setSending] = useState(false);
  const [orderError, setOrderError] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const lowerTreeRef = useRef<HTMLButtonElement>(null);
  const priceRowRef = useRef<HTMLDivElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<{ shake?: ReturnType<typeof setTimeout>; snow?: ReturnType<typeof setTimeout> }>({});

  useEffect(
    () => () => {
      clearTimeout(timers.current.shake);
      clearTimeout(timers.current.snow);
    },
    []
  );

  useEffect(() => {
    if (orderDone) okRef.current?.focus();
  }, [orderDone]);

  const p = calcPricing(qty, gift);
  const priceText = countN ? uah(countN) : uah(p.total);
  const priceSize =
    String(p.subtotal).length >= 4 ? 'clamp(36px, 9.5vw, 56px)' : gift ? 'clamp(44px, 12vw, 70px)' : 'clamp(48px, 14vw, 84px)';
  const priceAnim = flash.on ? `${flash.k % 2 ? 'mm-flash-b' : 'mm-flash-a'} 1.3s ease-in-out` : 'none';
  const formTreeAnim = formShake
    ? `${formK % 2 ? 'mm-shake-a' : 'mm-shake-b'} 0.7s ease-in-out`
    : 'mm-tree 2.6s ease-in-out infinite';
  const burstSet = formK % 2 ? 'b' : 'a';

  const shakeLower = () => {
    setFormK((k) => k + 1);
    setFormSnowOn(true);
    setFormShake(true);
    clearTimeout(timers.current.shake);
    timers.current.shake = setTimeout(() => setFormShake(false), 750);
    clearTimeout(timers.current.snow);
    timers.current.snow = setTimeout(() => setFormSnowOn(false), 3300);
    shakeLowerTree(lowerTreeRef.current);
    priceRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  /* ---------- Телефон ---------- */
  const phoneFocus = (e: FocusEvent) => {
    const el = e.currentTarget as HTMLInputElement;
    if (el.value) return;
    el.value = '+380';
    const put = () => {
      try {
        el.setSelectionRange(4, 4);
      } catch {
        /* ignore */
      }
    };
    put();
    setTimeout(put, 0);
  };
  const phoneBlur = (e: FocusEvent) => {
    const el = e.currentTarget as HTMLInputElement;
    if (el.value.trim() === '+380') el.value = '';
  };
  // Перевіряємо одразу під час введення, щоб стан валідності завжди відповідав значенню
  const phoneInput = (e: Event) => {
    const el = e.currentTarget as HTMLInputElement;
    el.setCustomValidity(el.value && !normalizeUaPhone(el.value) ? 'Введіть повний номер телефону' : '');
  };

  /* ---------- Відправка ---------- */
  const submitOrder = async (e: Event) => {
    e.preventDefault();
    const f = formRef.current;
    if (!f || sending) return;
    const el = f.elements;
    const phone = el.namedItem('phone') as HTMLInputElement;
    phone.setCustomValidity(phone.value && !normalizeUaPhone(phone.value) ? 'Введіть повний номер телефону' : '');
    if (!f.reportValidity()) return;

    const val = (n: string) => ((el.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    const done = () => {
      f.reset();
      setSending(false);
      setOrderError(false);
      setQty(1);
      setOrderDone(true);
    };

    // Бот заповнив приховане поле — вдаємо успіх
    if (val('website')) {
      done();
      return;
    }

    setSending(true);
    setOrderError(false);
    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: val('name'),
          phone: val('phone'),
          color,
          qty,
          gift,
          website: val('website'),
          page: location.href
        })
      });
      if (!res.ok) throw new Error(String(res.status));
      try {
        window.fbq?.('track', 'Lead', { value: p.total, currency: 'UAH' });
      } catch {
        /* аналітика не критична */
      }
      done();
    } catch {
      setSending(false);
      setOrderError(true);
    }
  };

  const closeOrder = () => setOrderDone(false);
  const okBack = () => {
    setOrderDone(false);
    setTimeout(() => document.getElementById('mm-gallery')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };

  return (
    <>
      {/* ---------- Ціна ---------- */}
      <div ref={priceRowRef} class="mm-price-row">
        <s class="mm-old-price">{uah(p.oldTotal)}</s>
        <span class="mm-pricewrap">
          <span id="mm-price-num" class="mm-price" style={{ fontSize: priceSize, animation: priceAnim }}>
            {priceText}
          </span>
          {p.discountPct > 0 && <span class="mm-badge">−{p.discountPct}%</span>}
        </span>
      </div>

      {/* ---------- Кількість ---------- */}
      <div class="mm-qty">
        <div class="mm-qty-row">
          <span class="mm-qty-label">Кількість:</span>
          <div class="mm-qty-group" role="group" aria-label="Кількість товару">
            <button type="button" class="mm-qty-btn" aria-label="Менше" onClick={() => qty > MIN_QTY && setQty(qty - 1)}>
              −
            </button>
            <span class="mm-qty-val" aria-live="polite">
              {qty} шт
            </span>
            <button type="button" class="mm-qty-btn" aria-label="Більше" onClick={() => qty < MAX_QTY && setQty(qty + 1)}>
              +
            </button>
          </div>
        </div>
        <span class="mm-bulk-note">Від 2 шт — {uah(BULK_PRICE)}</span>
      </div>

      {/* ---------- Нижня ялинка ---------- */}
      <div class="mm-lower">
        <button
          ref={lowerTreeRef}
          type="button"
          class="mm-tree-btn mm-tree-btn--lower"
          onClick={shakeLower}
          aria-label="Потрусити ялинку"
        >
          <span class="mm-tree" style={{ animation: formTreeAnim }}>
            <span class="mm-tree-inner">
              <img class="mm-tree-img" src={treeImg.src} width={treeImg.width} height={treeImg.height} alt="" />
              <TreeStar />
            </span>
          </span>
          {formSnowOn && (
            <span class="mm-burst-origin" aria-hidden="true">
              {BURST_FLAKES.map((f, i) => (
                <span
                  key={`${formK}-${i}`}
                  class="mm-flake"
                  style={{
                    left: `${-f.size / 2}px`,
                    top: `${-f.size / 2}px`,
                    '--bx': f.bx,
                    '--by': f.by,
                    '--br': f.br,
                    animation: `mm-burst-${burstSet} ${f.dur} cubic-bezier(0.15, 0.7, 0.3, 1) ${f.delay} both`
                  }}
                >
                  <img src={f.alt ? snow2.src : snow1.src} alt="" style={{ width: `${f.size}px`, height: `${f.size}px` }} />
                </span>
              ))}
            </span>
          )}
        </button>
        <div class="mm-sign-wrap">
          <span class="mm-sign" aria-hidden="true" style={{ opacity: giving || gift ? 0 : 1 }}>
            {SIGN_LETTERS.map((l, i) => (
              <span key={i} class="mm-letter" style={{ animation: l.anim }}>
                {l.ch}
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* ---------- Форма ---------- */}
      <form id="order-form" ref={formRef} class="mm-form" onSubmit={submitOrder}>
        <p class="mm-form-title">Ми Вам зателефонуємо.</p>
        <label class="mm-field">
          Ваше прізвище, імʼя, по батькові
          <input
            class="mm-input"
            type="text"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="Прізвище, імʼя, по батькові"
          />
        </label>
        <label class="mm-field">
          Введіть ваш номер телефону
          <input
            class="mm-input"
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            required
            maxLength={20}
            placeholder="+380"
            onInput={phoneInput}
            onFocus={phoneFocus}
            onBlur={phoneBlur}
          />
        </label>
        <input class="mm-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" class="mm-submit" disabled={sending}>
          {sending ? 'НАДСИЛАЄМО…' : 'ЗАМОВИТИ'}
        </button>
        {orderError && (
          <p class="mm-error" role="alert">
            Не вдалося надіслати замовлення. Зателефонуйте нам: <a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a>
          </p>
        )}
      </form>

      {/* ---------- Дякуємо ---------- */}
      {orderDone && (
        <div class="mm-modal" onClick={closeOrder} onKeyDown={(e) => e.key === 'Escape' && closeOrder()}>
          <div
            class="mm-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mm-thanks-title"
            onClick={(e) => e.stopPropagation()}
          >
            <img class="mm-modal-tree" src={treeImg.src} alt="" aria-hidden="true" />
            <button type="button" class="mm-modal-close" onClick={closeOrder} aria-label="Закрити">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <h2 id="mm-thanks-title">Дякуємо за замовлення!</h2>
            <p class="mm-modal-text">Ми з вами звʼяжемося найближчим часом!</p>
            <p class="mm-modal-text mm-modal-text--strong">Будь ласка, очікуйте дзвінка!</p>
            <button ref={okRef} type="button" class="mm-modal-ok" onClick={okBack}>
              Добре
            </button>
          </div>
        </div>
      )}
    </>
  );
}
