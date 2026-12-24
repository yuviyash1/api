(() => {
  if (window.__frozenOff) { window.__frozenOff(); return; }

  const FADE_MS = 10000; // Adjust fade-in duration (ms)
  let retryTimer = null;

  const findCard = () => document.getElementById('searchForm')?.parentElement;

  const mount = (card) => {
    const style = document.createElement('style');
    style.textContent = `
      /* Icy card (class repeated so it overrides the Christmas styles) */
      .frozen-card.frozen-card {
        position: relative;
        background:
          radial-gradient(circle at 0 0, rgba(255,255,255,.95), transparent 28%),
          radial-gradient(circle at 100% 0, rgba(255,255,255,.85), transparent 25%),
          radial-gradient(circle at 100% 100%, rgba(255,255,255,.9), transparent 30%),
          radial-gradient(circle at 0 100%, rgba(255,255,255,.7), transparent 22%),
          linear-gradient(135deg, #b9defb 0%, #dbf0ff 35%, #a8d4f7 65%, #cfeaff 100%) !important;
        border: 2px solid #e0f2fe !important;
        box-shadow:
          inset 0 0 28px 8px rgba(255,255,255,.85),
          0 0 0 3px #7dc0ee,
          0 0 22px 4px rgba(96,180,245,.55) !important;
        transition:
          background ${FADE_MS}ms ease,
          border-color ${FADE_MS}ms ease,
          box-shadow ${FADE_MS}ms ease !important;
      }
      .frozen-card.frozen-card.frozen-init {
        background: transparent !important;
        border-color: transparent !important;
        box-shadow: none !important;
      }

      /* Ice shine sweeping across */
      .frozen-card::after {
        content: ""; position: absolute; inset: 0; z-index: 1;
        border-radius: inherit; pointer-events: none;
        background: linear-gradient(110deg, transparent 40%, rgba(255,255,255,.65) 50%, transparent 60%) no-repeat;
        background-size: 250% 100%;
        opacity: 1;
        transition: opacity ${FADE_MS}ms ease;
        animation: frozen-shine 6s ease-in-out infinite;
      }
      .frozen-card.frozen-init::after {
        opacity: 0;
        animation: none;
      }
      @keyframes frozen-shine {
        0%       { background-position: 150% 0; }
        60%,100% { background-position: -50% 0; }
      }

      /* Frosted glass fields */
      .frozen-card input:not([type=checkbox]):not([type=hidden]),
      .frozen-card select,
      .frozen-card #recruiter-dropdown-btn,
      .frozen-card a[href="search.php"],
      .frozen-card button[type=button][onclick^="toggleAdvanced"] {
        background-color: rgba(255,255,255,.82) !important;
        border-color: #7dbbe8 !important;
        transition: background-color ${FADE_MS}ms ease, border-color ${FADE_MS}ms ease !important;
      }
      .frozen-card.frozen-init input:not([type=checkbox]):not([type=hidden]),
      .frozen-card.frozen-init select,
      .frozen-card.frozen-init #recruiter-dropdown-btn,
      .frozen-card.frozen-init a[href="search.php"],
      .frozen-card.frozen-init button[type=button][onclick^="toggleAdvanced"] {
        background-color: transparent !important;
        border-color: transparent !important;
      }
      .frozen-card .bg-gray-50 {
        background-color: rgba(255,255,255,.5) !important;
        border-color: #93c8ee !important;
        transition: background-color ${FADE_MS}ms ease, border-color ${FADE_MS}ms ease !important;
      }
      .frozen-card.frozen-init .bg-gray-50 {
        background-color: transparent !important;
        border-color: transparent !important;
      }
      .frozen-card span, .frozen-card h4, .frozen-card label { text-shadow: 0 1px 0 rgba(255,255,255,.7); }
      .frozen-card .text-gray-700 { color: #0c3a5e !important; }
      .frozen-card .border-t { border-color: #8cc4ec !important; }

      /* Turn the falling snow white so it shows on blue */
      .frozen-card .xmas-canvas {
        filter: brightness(0) invert(1) drop-shadow(0 0 2px #2563eb);
        transition: filter ${FADE_MS}ms ease;
      }
      .frozen-card.frozen-init .xmas-canvas {
        filter: none;
      }

      .frozen-deco {
        position: absolute;
        pointer-events: none;
        opacity: 0;
        transition: opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease;
      }
      .frozen-deco.frozen-show { opacity: 1; }

      .frozen-frost {
        width: 100px; height: 100px; z-index: 1;
        filter: drop-shadow(0 0 2px #3b9ae0);
      }
      .frozen-frost-tl { top: 0; left: 0; transform: scale(1); }
      .frozen-frost-tr { top: 0; right: 0; transform: scaleX(-1); }
      .frozen-frost-bl { bottom: 0; left: 0; transform: scaleY(-1); }
      .frozen-frost-br { bottom: 0; right: 0; transform: scale(-1); }

      .frozen-icicles {
        top: 100%; left: 90px; width: calc(100% - 110px); height: 22px; z-index: 5;
        transform: translateY(-6px);
        filter: drop-shadow(0 2px 2px rgba(30,100,180,.45));
      }
      .frozen-icicles.frozen-show { transform: translateY(0); }

      @media (prefers-reduced-motion: reduce) {
        .frozen-card, .frozen-card::after, .frozen-deco, .frozen-card .xmas-canvas,
        .frozen-card input, .frozen-card select, .frozen-card .bg-gray-50 {
          transition: none !important;
          animation: none !important;
        }
        .frozen-deco { opacity: 1 !important; }
      }
    `;
    document.head.appendChild(style);
    card.classList.add('frozen-card', 'frozen-init');

    const added = [];
    const addSvg = (className, viewBox, inner) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'frozen-deco ' + className);
      svg.setAttribute('viewBox', viewBox);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = inner;
      card.appendChild(svg);
      added.push(svg);
      return svg;
    };

    // ---------- Frost crystals in the corners ----------
    const crystal = () => {
      let d = '';
      [5, 25, 45, 65, 85].forEach((deg, i) => {
        const a = deg * Math.PI / 180;
        const len = i % 2 ? 60 : 92;
        d += `M0 0L${Math.cos(a) * len} ${Math.sin(a) * len}`;
        for (let t = 14; t < len - 6; t += 12) {
          const x = Math.cos(a) * t, y = Math.sin(a) * t;
          const s = (len - t) * 0.22;
          [-0.8, 0.8].forEach(off => {
            d += `M${x} ${y}l${Math.cos(a + off) * s} ${Math.sin(a + off) * s}`;
          });
        }
      });
      return `<path d="${d}" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    };

    ['frozen-frost-tl', 'frozen-frost-tr', 'frozen-frost-bl', 'frozen-frost-br'].forEach((cls) => {
      addSvg('frozen-frost ' + cls, '0 0 100 100', crystal());
    });

    // ---------- Icicles along the bottom ----------
    let icicles = '';
    for (let x = 0; x < 600; ) {
      const width = 5 + Math.random() * 7;
      const length = 6 + Math.random() * 16;
      icicles += `M${x} 0Q${x + width * 0.35} ${length * 0.4} ${x + width / 2} ${length}` +
                 `Q${x + width * 0.65} ${length * 0.4} ${x + width} 0Z`;
      x += width + Math.random() * 4;
    }
    addSvg('frozen-icicles', '0 0 600 22',
      `<defs><linearGradient id="frozenIce" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#60b4f0"/>
       </linearGradient></defs>
       <path fill="url(#frozenIce)" d="${icicles}"/>`);

    // Trigger fade-in after initial layout paints
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.classList.remove('frozen-init');
        added.forEach(el => el.classList.add('frozen-show'));
      });
    });

    // ---------- Cleanup ----------
    window.__frozenOff = () => {
      clearTimeout(retryTimer);
      added.forEach(el => el.remove());
      style.remove();
      card.classList.remove('frozen-card', 'frozen-init');
      delete window.__frozenOff;
    };

    console.log('❄️ Frozen effect fading in. Run the script again to turn it off.');
  };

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
