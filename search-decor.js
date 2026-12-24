(() => {
  // Running the script again switches the effect off
  if (window.__xmasOff) { window.__xmasOff(); return; }

  const FADE_MS = 60000; // Adjust fade-in duration (ms)
  let retryTimer = null;
  let fadeTimer = null;

  const findCard = () => document.getElementById('searchForm')?.parentElement;

  const mount = (card) => {
    // ---------- Styles ----------
    const style = document.createElement('style');
    style.textContent = `
      .xmas-card {
        position: relative;
        padding-top: 34px !important;
        padding-bottom: 22px !important;
        background: linear-gradient(180deg, #eaf4ff 0%, #ffffff 45%, #f3f9ff 100%) !important;
        border: 2px solid #b91c1c !important;
        box-shadow: 0 0 0 3px #fff, 0 0 0 5px #15803d, 0 10px 28px rgba(30,64,175,.18) !important;
      }
      .xmas-card,
      .xmas-card button[type=submit],
      .xmas-card input:not([type=checkbox]),
      .xmas-card select {
        transition:
          background ${FADE_MS}ms ease,
          border-color ${FADE_MS}ms ease,
          box-shadow ${FADE_MS}ms ease,
          padding ${FADE_MS}ms ease !important;
      }
      .xmas-card.xmas-init {
        background: transparent !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }
      .xmas-card.xmas-init button[type=submit] {
        box-shadow: none !important;
      }
      .xmas-card input:not([type=checkbox]):focus,
      .xmas-card select:focus {
        border-color: #dc2626 !important;
        box-shadow: 0 0 0 2px rgba(220,38,38,.3) !important;
      }
      .xmas-card input[type=checkbox] { accent-color: #15803d; color: #15803d; }
      .xmas-card button[type=submit] {
        background: linear-gradient(135deg, #dc2626, #991b1b) !important;
        box-shadow: 0 0 10px rgba(220,38,38,.5) !important;
      }
      .xmas-card button[type=submit]::after { content: "🎅"; margin-left: 2px; }

      .xmas-deco {
        position: absolute;
        pointer-events: none;
        user-select: none;
        opacity: 0;
        transition: opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease;
      }
      .xmas-deco.xmas-show { opacity: 1; }

      .xmas-snowcap {
        top: -12px; left: 4px; width: calc(100% - 8px); height: 24px; z-index: 20;
        filter: drop-shadow(0 2px 1px rgba(59,130,246,.3));
      }
      .xmas-lights {
        top: 12px; left: 14px; right: 14px; height: 18px; z-index: 20;
        display: flex; justify-content: space-between;
        border-top: 1.5px solid #14532d;
      }
      .xmas-bulb {
        width: 7px; height: 11px; margin-top: 2px; position: relative;
        border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
        background: var(--c);
        animation: xmas-blink 1.4s ease-in-out infinite;
      }
      .xmas-bulb::before {
        content: ""; position: absolute; top: -3px; left: 1.5px;
        width: 4px; height: 4px; background: #374151;
      }
      @keyframes xmas-blink {
        0%,100% { opacity: 1;  box-shadow: 0 0 8px 3px var(--c); }
        50%     { opacity: .4; box-shadow: 0 0 1px 0 var(--c); }
      }
      .xmas-badge {
        top: -17px; left: 50%; transform: translate(-50%, -6px); z-index: 21;
        background: linear-gradient(135deg, #b91c1c, #7f1d1d); color: #fff;
        font: 700 11px/1 system-ui, sans-serif; letter-spacing: .5px;
        padding: 6px 14px; border-radius: 999px; border: 2px solid #fde68a;
        white-space: nowrap;
      }
      .xmas-badge.xmas-show { transform: translate(-50%, 0); }
      .xmas-corner { bottom: -14px; font-size: 26px; line-height: 1; z-index: 20; }
      .xmas-canvas { inset: 0; width: 100%; height: 100%; z-index: 10; border-radius: inherit; }

      @media (prefers-reduced-motion: reduce) {
        .xmas-card, .xmas-deco, .xmas-bulb {
          transition: none !important;
          animation: none !important;
        }
        .xmas-deco { opacity: 1 !important; }
      }
    `;
    document.head.appendChild(style);

    card.classList.add('xmas-card', 'xmas-init');

    const added = [];
    const add = (tag, className, html = '') => {
      const el = document.createElement(tag);
      el.className = 'xmas-deco ' + className;
      el.innerHTML = html;
      el.setAttribute('aria-hidden', 'true');
      card.appendChild(el);
      added.push(el);
      return el;
    };

    // ---------- Snow cap, badge, corner decorations ----------
    const cap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    cap.setAttribute('class', 'xmas-deco xmas-snowcap');
    cap.setAttribute('viewBox', '0 0 600 24');
    cap.setAttribute('preserveAspectRatio', 'none');
    cap.innerHTML = `<path fill="#fff" d="M0 12 Q4 2 20 5 Q60 0 100 6 T200 5 T300 6 T400 4 T500 6 T580 5 Q598 3 600 12
      Q585 20 570 13 Q550 10 530 15 Q515 24 500 14 Q470 9 440 14 Q420 21 400 13 Q370 9 340 15
      Q322 23 305 13 Q270 9 240 14 Q220 20 200 13 Q170 9 140 15 Q122 24 105 14 Q75 9 50 14 Q30 22 15 13 Z"/>`;
    card.appendChild(cap);
    added.push(cap);

    add('div', 'xmas-badge', '🎄 Merry Christmas &amp; Happy Sourcing! 🎁');
    add('div', 'xmas-corner', '⛄').style.left = '10px';
    add('div', 'xmas-corner', '🎄').style.left = '46px';

    // ---------- Festive placeholder ----------
    const search = card.querySelector('input[name="q"]');
    const oldPlaceholder = search?.placeholder;
    if (search && oldPlaceholder && !search.placeholder.startsWith('❄️ ')) {
      search.placeholder = '❄️ ' + oldPlaceholder;
    }

    // ---------- String lights ----------
    const lights = add('div', 'xmas-lights');
    const colors = ['#ef4444', '#22c55e', '#facc15', '#3b82f6', '#ec4899'];
    const buildLights = width => {
      const count = Math.max(8, Math.floor(width / 34));
      if (lights.children.length === count) return;
      lights.innerHTML = Array.from({ length: count }, (_, i) =>
        `<span class="xmas-bulb" style="--c:${colors[i % colors.length]};animation-delay:${(i % 4) * 0.35}s"></span>`
      ).join('');
    };

    // ---------- Falling snow ----------
    const canvas = add('canvas', 'xmas-canvas');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, flakes = [], frame, last = performance.now();

    const newFlake = (randomY = true) => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: Math.random() * 2.5 + 1,
      speed: Math.random() * 25 + 15,
      phase: Math.random() * Math.PI * 2
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = card.clientWidth;
      h = card.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(150, Math.round((w * h) / 2500));
      while (flakes.length < target) flakes.push(newFlake());
      flakes.length = target;
      buildLights(w);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(card);
    resize();

    const draw = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(147,197,253,.8)';
      flakes.forEach((f, i) => {
        f.y += f.speed * dt;
        f.phase += dt;
        f.x += Math.sin(f.phase) * 12 * dt;
        if (f.y > h + 5) flakes[i] = newFlake(false);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    // Trigger fade-in after initial layout paints
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.classList.remove('xmas-init');
        added.forEach(el => el.classList.add('xmas-show'));
      });
    });

    // Clear transition rules after fade completes so ResizeObserver / focus stay snappy
    fadeTimer = setTimeout(() => {
      card.style.setProperty('--xmas-done', '1');
    }, FADE_MS + 100);

    // ---------- Cleanup ----------
    window.__xmasOff = () => {
      clearTimeout(retryTimer);
      clearTimeout(fadeTimer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      added.forEach(el => el.remove());
      style.remove();
      card.classList.remove('xmas-card', 'xmas-init');
      if (search && oldPlaceholder !== undefined) search.placeholder = oldPlaceholder;
      delete window.__xmasOff;
    };

    console.log('🎄 Winter mode fading in. Run the script again to turn it off.');
  };

  // Wait briefly if #searchForm is rendered asynchronously by client JS
  let attempts = 0;
  const tryMount = () => {
    const card = findCard();
    if (card) return mount(card);
    if (++attempts < 40) {
      retryTimer = setTimeout(tryMount, 150);
    } else {
      console.warn('Card with #searchForm not found');
    }
  };
  tryMount();
})();
