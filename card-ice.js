(() => {
  window.unfreezeCards?.(); // safe to run again

  const FADE_MS = 10000; // Slower fade-in duration (ms)

  // Texture and icicles (inline SVG, no external files)
  const svg = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

  const grain = svg(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
    <filter id='f'>
      <feTurbulence type='fractalNoise' baseFrequency='.09' numOctaves='5' stitchTiles='stitch'/>
      <feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -1.1'/>
    </filter>
    <rect width='100%' height='100%' filter='url(#f)'/>
  </svg>`);

  const icicles = color => svg(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='22'>
    <path fill='${color}' d='M0 0H160V3L152 4L148 16L144 4L128 5L124 11L120 4L100 3L95 21L90 4L72 5L68 13L64 4L44 3L40 18L35 4L18 5L14 10L10 4L0 3Z'/>
  </svg>`);

  const style = document.createElement('style');
  style.id = 'frost-style';
  style.textContent = `
    .frozen {
      border: 1.5px solid #9fdcff !important;
      box-shadow: 0 0 0 2px rgba(186,230,253,.6), 0 6px 22px rgba(56,189,248,.35) !important;
      transition: border-color ${FADE_MS}ms ease, box-shadow ${FADE_MS}ms ease !important;
    }
    .frozen.frost-init {
      border-color: transparent !important;
      box-shadow: none !important;
    }

    .frost-layer {
      position: absolute; inset: 0; z-index: 5;
      border-radius: inherit; overflow: hidden; pointer-events: none;
      --ice: 125,200,245;
      box-shadow: inset 0 0 28px rgba(var(--ice),.55), inset 0 0 8px rgba(255,255,255,.9);
      opacity: 1;
      transition: opacity ${FADE_MS}ms ease, box-shadow ${FADE_MS}ms ease;
    }
    .frost-layer.frost-layer-init {
      opacity: 0;
      box-shadow: none;
    }
    .frost-dark .frost-layer {
      --ice: 190,230,255;
    }

    /* frost creeping in from the edges, center stays readable */
    .frost-layer::before {
      content: ''; position: absolute; inset: 0;
      background:
        ${grain},
        linear-gradient(135deg, rgba(var(--ice),.75), transparent 22%),
        linear-gradient(315deg, rgba(var(--ice),.75), transparent 22%),
        linear-gradient(225deg, rgba(var(--ice),.5), transparent 16%),
        linear-gradient(45deg,  rgba(var(--ice),.5), transparent 16%);
      -webkit-mask-image: radial-gradient(ellipse at center, transparent 42%, #000 92%);
              mask-image: radial-gradient(ellipse at center, transparent 42%, #000 92%);
    }

    /* icicles along the top */
    .frost-icicles {
      position: absolute; top: 0; left: 0; right: 0; height: 22px;
      background: ${icicles('#a8dcf7')} repeat-x;
      opacity: .85;
      transform: translateY(0);
      transition: opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease;
    }
    .frost-layer-init .frost-icicles {
      opacity: 0;
      transform: translateY(-8px);
    }
    .frost-dark .frost-icicles { background-image: ${icicles('#e0f4ff')}; }

    /* moving glint */
    .frost-layer::after {
      content: ''; position: absolute; top: 0; bottom: 0; width: 18%; left: -30%;
      background: linear-gradient(100deg, transparent, rgba(var(--ice),.35), transparent);
      opacity: 1;
      transition: opacity ${FADE_MS}ms ease;
      animation: frost-glint 6s ease-in-out infinite;
    }
    .frost-layer-init::after {
      opacity: 0;
      animation: none;
    }
    @keyframes frost-glint { 0%, 55% { left: -30%; } 100% { left: 130%; } }

    .frost-flake {
      position: absolute; top: -16px; color: #7cc4ee;
      animation: frost-fall linear infinite;
    }
    .frost-dark .frost-flake { color: #fff; }
    @keyframes frost-fall {
      0%   { transform: translate(0,0) rotate(0); opacity: 0; }
      15%  { opacity: .8; }
      100% { transform: translate(18px,240px) rotate(220deg); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .frozen, .frost-layer, .frost-icicles, .frost-layer::after, .frost-flake {
        transition: none !important;
        animation: none !important;
      }
      .frost-layer, .frost-icicles { opacity: 1 !important; }
    }
  `;
  document.head.appendChild(style);

  const pendingFade = new Set();
  let fadeFrame = null;

  const scheduleFade = (card, layer) => {
    pendingFade.add([card, layer]);
    if (fadeFrame) return;
    fadeFrame = requestAnimationFrame(() => {
      fadeFrame = requestAnimationFrame(() => {
        pendingFade.forEach(([c, l]) => {
          c.classList.remove('frost-init');
          l.classList.remove('frost-layer-init');
        });
        pendingFade.clear();
        fadeFrame = null;
      });
    });
  };

  const freeze = card => {
    if (card.querySelector(':scope > .frost-layer')) return;

    // Dark cards = Z+ profiles
    const dark = card.matches('.z-plus-card, .from-purple-950');
    card.classList.add('frozen', 'frost-init');
    card.classList.toggle('frost-dark', dark);

    const layer = document.createElement('div');
    layer.className = 'frost-layer frost-layer-init';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="frost-icicles"></div>';

    for (let i = 0; i < 9; i++) {
      const flake = document.createElement('span');
      flake.className = 'frost-flake';
      flake.textContent = i % 2 ? '❄' : '❅';
      flake.style.cssText = `
        left:${Math.random() * 97}%;
        font-size:${8 + Math.random() * 9}px;
        animation-duration:${5 + Math.random() * 6}s;
        animation-delay:-${Math.random() * 10}s;`;
      layer.appendChild(flake);
    }
    card.appendChild(layer);
    scheduleFade(card, layer);
  };

  const freezeAll = () =>
    document.querySelectorAll('[data-candidate-card]').forEach(freeze);

  freezeAll();

  // Also freeze cards loaded later (pagination, filters, AJAX)
  const observer = new MutationObserver(freezeAll);
  observer.observe(document.body, { childList: true, subtree: true });

  window.unfreezeCards = () => {
    observer.disconnect();
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    pendingFade.clear();
    document.querySelectorAll('.frost-layer, #frost-style').forEach(el => el.remove());
    document.querySelectorAll('.frozen').forEach(el => el.classList.remove('frozen', 'frost-init', 'frost-dark'));
    delete window.unfreezeCards;
  };

  console.log(`❄ Froze ${document.querySelectorAll('.frozen').length} cards. Run unfreezeCards() to undo.`);
})();
