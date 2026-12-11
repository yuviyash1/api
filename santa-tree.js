(() => {
  if (!window.location.pathname.endsWith('view_candidate.php')) {
    console.warn('Not on view_candidate.php — skipping.');
    return;
  }

  // 0. Stop any previous run and clean up old effects
  if (typeof window.__atsXmasStop === 'function') window.__atsXmasStop();
  document
    .querySelectorAll(
      '.ats-card-snow-cap, .ats-card-snow-style, .ats-blue-snow-overlay, .ats-xmas-trees-layer, .ats-xmas-trees-style, .ats-santa-lumberjack-layer, .ats-santa-lumberjack-style'
    )
    .forEach(el => el.remove());

  // 1. Find the blue candidate header card
  const blueCard = Array.from(document.querySelectorAll('div'))
    .reverse()
    .find(el => {
      if (!el.textContent.includes('Client Name:') || !el.textContent.includes('Experience:')) return false;
      const bg = getComputedStyle(el).backgroundColor;
      const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return match && Number(match[3]) > 180 && Number(match[3]) > Number(match[1]) + 80;
    });

  if (!blueCard) {
    console.error('Could not find the blue candidate card.');
    return;
  }

  if (getComputedStyle(blueCard).position === 'static') blueCard.style.position = 'relative';
  blueCard.style.overflow = 'hidden';

  // Keep candidate text above the decorative layer
  Array.from(blueCard.children).forEach(child => {
    if (getComputedStyle(child).position === 'static') child.style.position = 'relative';
    child.style.zIndex = '3';
  });

  // 2. Sizing: everything scales with the card height
  const H = blueCard.offsetHeight || 150;
  const S = Math.min(1.25, Math.max(0.6, H / 150));
  const GROUND = Math.round(12 * S);

  // 3. Styles
  const style = document.createElement('style');
  style.className = 'ats-santa-lumberjack-style';
  style.textContent = `
    .ats-santa-lumberjack-layer {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      overflow: hidden; border-radius: inherit;
    }
    .ats-ambient, .ats-stage { position: absolute; inset: 0; }
    .ats-stage { transition: opacity 0.9s ease; }
    .ats-stage.is-fading { opacity: 0; }

    /* ---------- ambient: stars, snowfall, ground ---------- */
    @keyframes atsTwinkle { 0%,100% { opacity: .15; transform: scale(.7); } 50% { opacity: .95; transform: scale(1.15); } }
    .ats-star {
      position: absolute; width: 3px; height: 3px; border-radius: 50%;
      background: #fff; box-shadow: 0 0 6px 1px rgba(255,255,255,.7);
      animation: atsTwinkle 2.6s ease-in-out infinite;
    }
    @keyframes atsSnowFall {
      0%   { transform: translate(0, -12px); opacity: 0; }
      10%  { opacity: .9; }
      90%  { opacity: .9; }
      100% { transform: translate(var(--drift), var(--fall)); opacity: 0; }
    }
    .ats-flake {
      position: absolute; top: 0; border-radius: 50%; background: #fff;
      animation: atsSnowFall linear infinite;
    }
    .ats-ground { position: absolute; left: 0; bottom: 0; width: 100%; display: block; }

    /* ---------- trees ---------- */
    @keyframes atsLightBlink { 0%,100% { opacity: 1; } 50% { opacity: .3; } }
    @keyframes atsStarPulse { 0%,100% { filter: drop-shadow(0 0 2px #fde047); } 50% { filter: drop-shadow(0 0 7px #fde047); } }
    @keyframes atsTreeShake {
      0%,100% { transform: scale(1) rotate(0deg); }
      25% { transform: scale(1) rotate(-3.5deg); }
      75% { transform: scale(1) rotate(3deg); }
    }
    .ats-grow-tree {
      position: absolute; transform-origin: bottom center; transform: scale(0);
      transition: transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
      filter: drop-shadow(0 2px 4px rgba(0, 20, 60, 0.3));
    }
    .ats-grow-tree.is-grown { transform: scale(1); }
    .ats-grow-tree.is-hit { animation: atsTreeShake 0.36s ease-in-out; }
    .ats-grow-tree.is-chopped {
      animation: none;
      transition: transform 0.7s cubic-bezier(0.55, 0.06, 0.68, 0.19), opacity 0.5s ease 0.35s;
      transform: rotate(-88deg) scale(0.95);
      opacity: 0;
    }
    .ats-bulb { animation: atsLightBlink 1.4s ease-in-out infinite; }
    .ats-tree-star { animation: atsStarPulse 1.8s ease-in-out infinite; }

    /* ---------- Santa ---------- */
    @keyframes atsWalkBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
    @keyframes atsLegA { 0%,100% { transform: rotate(-24deg); } 50% { transform: rotate(24deg); } }
    @keyframes atsLegB { 0%,100% { transform: rotate(24deg); } 50% { transform: rotate(-24deg); } }
    @keyframes atsAxeChop { 0% { transform: rotate(-30deg); } 45% { transform: rotate(55deg); } 100% { transform: rotate(-30deg); } }
    @keyframes atsBodyLean { 0%,100% { transform: rotate(0deg); } 45% { transform: rotate(5deg); } }
    @keyframes atsBubbleIn { 0% { transform: scale(0) translateY(6px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }

    .ats-lumber-santa { position: absolute; transform-origin: bottom center; filter: drop-shadow(0 2px 4px rgba(0,0,0,.3)); }
    .ats-santa-flip { transform-origin: center center; transform: scaleX(var(--dir, -1)); }
    .ats-santa-inner { transform-origin: bottom center; }
    .ats-lumber-santa.is-walking .ats-santa-inner { animation: atsWalkBob 0.34s ease-in-out infinite; }
    .ats-lumber-santa.is-chopping .ats-santa-inner { animation: atsBodyLean 0.36s ease-in-out infinite; }
    .ats-santa-leg { transform-box: fill-box; transform-origin: 50% 0; }
    .ats-lumber-santa.is-walking .ats-leg-a { animation: atsLegA 0.34s ease-in-out infinite; }
    .ats-lumber-santa.is-walking .ats-leg-b { animation: atsLegB 0.34s ease-in-out infinite; }
    .ats-santa-axe-arm { transform-origin: 34px 37px; transform: rotate(-18deg); }
    .ats-lumber-santa.is-chopping .ats-santa-axe-arm { animation: atsAxeChop 0.36s ease-in-out infinite; }

    .ats-bubble {
      position: absolute; right: 35%; bottom: 100%; white-space: nowrap;
      background: #fff; color: #b91c1c; font: 700 11px/1 system-ui, sans-serif;
      padding: 4px 8px; border-radius: 10px; margin-bottom: 2px;
      transform-origin: bottom right; animation: atsBubbleIn 0.35s ease-out forwards;
    }

    /* ---------- chips, puffs, gifts ---------- */
    @keyframes atsChipBurst { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(.3); opacity: 0; } }
    .ats-wood-chip { position: absolute; width: 5px; height: 5px; border-radius: 50%; animation: atsChipBurst 0.6s ease-out forwards; }
    @keyframes atsGiftPop { 0% { transform: translateY(0) scale(0); } 55% { transform: translateY(-14px) scale(1.15); } 100% { transform: translateY(0) scale(1); } }
    .ats-gift { position: absolute; transform-origin: bottom center; animation: atsGiftPop 0.6s cubic-bezier(.3,1.4,.5,1) forwards; filter: drop-shadow(0 2px 3px rgba(0,0,0,.3)); }

    @media (prefers-reduced-motion: reduce) {
      .ats-flake, .ats-star, .ats-bulb, .ats-tree-star { animation: none !important; }
    }
  `;
  document.head.appendChild(style);

  // 4. SVG builders
  const BULB_COLORS = ['#ef4444', '#fde047', '#38bdf8', '#f43f5e', '#facc15', '#a78bfa'];

  const getTreeSVG = (heightPx) => {
    const widthPx = Math.round(heightPx * 0.78);
    const bulbs = [
      [31, 34], [48, 36], [26, 56], [42, 53], [54, 58], [20, 79], [35, 76], [50, 80], [62, 78], [30, 66]
    ].map(([x, y], i) =>
      `<circle class="ats-bulb" style="animation-delay:${(i * 0.23).toFixed(2)}s" cx="${x}" cy="${y}" r="2.5" fill="${BULB_COLORS[i % BULB_COLORS.length]}" />`
    ).join('');
    return `
      <svg width="${widthPx}" height="${heightPx}" viewBox="0 0 80 104" style="display:block; overflow:visible;">
        <ellipse cx="40" cy="101" rx="25" ry="4" fill="rgba(255,255,255,0.85)" />
        <rect x="35" y="86" width="10" height="14" rx="1.5" fill="#6b3e26" />
        <polygon points="40,42 8,88 72,88" fill="#15803d" />
        <polygon points="40,42 40,88 72,88" fill="#166534" />
        <polygon points="40,24 14,64 66,64" fill="#16a34a" />
        <polygon points="40,24 40,64 66,64" fill="#15803d" />
        <polygon points="40,10 21,42 59,42" fill="#22c55e" />
        <polygon points="40,10 40,42 59,42" fill="#16a34a" />
        <!-- snow caps -->
        <polygon points="40,10 32.9,22 37,20 40,24 44,20 47.1,22" fill="#f8fafc" />
        <polygon points="40,24 30.9,38 35,35 40,40 45,35 49.1,38" fill="#f8fafc" />
        <polygon points="40,42 28.9,58 34,55 40,60 46,55 51.1,58" fill="#f8fafc" />
        <polygon points="14,82 8,88 20,88" fill="#f8fafc" opacity=".9" />
        <polygon points="66,82 72,88 60,88" fill="#f8fafc" opacity=".9" />
        <polygon class="ats-tree-star" points="40,0 42.2,5.2 47.8,5.6 43.5,9.2 44.8,14.6 40,11.6 35.2,14.6 36.5,9.2 32.2,5.6 37.8,5.2" fill="#facc15" />
        ${bulbs}
      </svg>
    `;
  };

  const getSantaSVG = (w, h) => `
    <svg width="${w}" height="${h}" viewBox="0 0 64 76" style="display:block; overflow:visible;">
      <!-- Legs & boots -->
      <g class="ats-santa-leg ats-leg-a"><rect x="21" y="60" width="8" height="13" rx="2" fill="#1e293b" /></g>
      <g class="ats-santa-leg ats-leg-b"><rect x="33" y="60" width="8" height="13" rx="2" fill="#1e293b" /></g>
      <!-- Red coat with white trim -->
      <rect x="17" y="34" width="28" height="30" rx="10" fill="#dc2626" />
      <rect x="17" y="60" width="28" height="4.5" rx="2" fill="#fff" />
      <rect x="29.5" y="36" width="3" height="24" fill="#fff" opacity=".85" />
      <!-- Belt & buckle -->
      <rect x="17" y="48" width="28" height="5" fill="#1e293b" />
      <rect x="28" y="47" width="7" height="7" rx="1" fill="none" stroke="#facc15" stroke-width="2" />
      <!-- Face & beard -->
      <circle cx="31" cy="24" r="9" fill="#fed7aa" />
      <circle cx="27" cy="27" r="2" fill="#fca5a5" opacity=".7" />
      <path d="M22,25 Q31,40 40,25 Q37,33 31,34 Q25,33 22,25 Z" fill="#ffffff" />
      <circle cx="34" cy="22" r="1.3" fill="#1e293b" />
      <!-- Hat -->
      <path d="M21,19 Q31,4 42,18 Z" fill="#dc2626" />
      <rect x="20" y="17" width="22" height="4.5" rx="2.2" fill="#ffffff" />
      <circle cx="43" cy="17" r="3.2" fill="#ffffff" />
      <!-- Swinging arm + axe -->
      <g class="ats-santa-axe-arm">
        <rect x="31" y="35" width="16" height="6" rx="3" fill="#b91c1c" />
        <circle cx="47" cy="38" r="3" fill="#ffffff" />
        <rect x="46" y="16" width="3.5" height="27" rx="1.5" fill="#92400e" />
        <path d="M49,16 L59,13 L59,24 L49,21 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1" />
      </g>
    </svg>
  `;

  const GIFT_COLORS = [['#ef4444', '#fde047'], ['#38bdf8', '#ffffff'], ['#a78bfa', '#fde047'], ['#22c55e', '#ef4444']];
  const getGiftSVG = (size, [box, ribbon]) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block; overflow:visible;">
      <rect x="3" y="10" width="18" height="12" rx="1.5" fill="${box}" />
      <rect x="2" y="7" width="20" height="5" rx="1.5" fill="${box}" />
      <rect x="10.5" y="7" width="3" height="15" fill="${ribbon}" />
      <path d="M12,7 C6,0 3,6 12,7 C21,6 18,0 12,7 Z" fill="${ribbon}" />
    </svg>
  `;

  // 5. Scene setup
  const layer = document.createElement('div');
  layer.className = 'ats-santa-lumberjack-layer';
  const ambient = document.createElement('div');
  ambient.className = 'ats-ambient';
  layer.appendChild(ambient);
  blueCard.appendChild(layer);

  let stage = null;
  let active = true;
  const alive = () => active && document.body.contains(layer);
  const wait = (ms) => new Promise(res => setTimeout(res, ms));

  window.__atsXmasStop = () => {
    active = false;
    layer.remove();
    style.remove();
  };

  const rand = (a, b) => a + Math.random() * (b - a);
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const buildAmbient = () => {
    const w = blueCard.offsetWidth || 600;
    ambient.innerHTML = '';

    // Twinkling stars concentrated on the right side
    const starCount = Math.max(5, Math.round(w / 100));
    for (let i = 0; i < starCount; i++) {
      const s = document.createElement('span');
      s.className = 'ats-star';
      s.style.left = `${rand(48, 98).toFixed(1)}%`;
      s.style.top = `${rand(4, 42).toFixed(1)}%`;
      s.style.animationDelay = `${rand(0, 2.6).toFixed(2)}s`;
      s.style.animationDuration = `${rand(1.8, 3.4).toFixed(2)}s`;
      ambient.appendChild(s);
    }

    // Falling snow across the right half
    const flakeCount = Math.min(55, Math.round(w / 16));
    for (let i = 0; i < flakeCount; i++) {
      const f = document.createElement('span');
      const size = rand(2, 4.5);
      f.className = 'ats-flake';
      f.style.width = f.style.height = `${size.toFixed(1)}px`;
      f.style.left = `${rand(45, 100).toFixed(1)}%`;
      f.style.opacity = rand(0.5, 0.95).toFixed(2);
      f.style.setProperty('--fall', `${H - GROUND + 4}px`);
      f.style.setProperty('--drift', `${rand(-26, 26).toFixed(0)}px`);
      f.style.animationDuration = `${rand(4, 9).toFixed(1)}s`;
      f.style.animationDelay = `-${rand(0, 9).toFixed(1)}s`;
      ambient.appendChild(f);
    }

    // Rolling snowy ground
    const ground = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ground.setAttribute('class', 'ats-ground');
    ground.setAttribute('viewBox', '0 0 600 24');
    ground.setAttribute('preserveAspectRatio', 'none');
    ground.setAttribute('height', GROUND + 4);
    ground.innerHTML = `
      <path d="M0,10 Q40,2 90,9 T200,8 T310,10 T420,7 T530,9 T600,6 L600,24 L0,24 Z" fill="#e2e8f0" />
      <path d="M0,14 Q50,8 110,14 T240,13 T370,15 T500,12 T600,14 L600,24 L0,24 Z" fill="#ffffff" />
    `;
    ambient.appendChild(ground);
  };

  const spawnPuff = (xPx, baseY, colors) => {
    for (let i = 0; i < 9; i++) {
      const chip = document.createElement('span');
      chip.className = 'ats-wood-chip';
      chip.style.left = `${xPx}px`;
      chip.style.bottom = `${baseY}px`;
      chip.style.background = colors[i % colors.length];
      chip.style.setProperty('--dx', `${(Math.random() * 54 - 34).toFixed(0)}px`);
      chip.style.setProperty('--dy', `${-(Math.random() * 30 + 10).toFixed(0)}px`);
      stage.appendChild(chip);
      setTimeout(() => chip.remove(), 650);
    }
  };

  // Trees positioned exclusively on the right side
  const treeConfigs = [
    { pct: 0.56, height: 58 },
    { pct: 0.67, height: 72 },
    { pct: 0.78, height: 64 },
    { pct: 0.89, height: 78 },
  ];

  const baseY = GROUND - 2;

  // 6. Static scene for reduced motion
  const renderStatic = () => {
    buildAmbient();
    stage = document.createElement('div');
    stage.className = 'ats-stage';
    layer.appendChild(stage);
    const cardWidth = blueCard.offsetWidth || 600;
    treeConfigs.forEach(cfg => {
      const h = Math.round(cfg.height * S);
      const w = Math.round(h * 0.78);
      const el = document.createElement('div');
      el.className = 'ats-grow-tree is-grown';
      el.style.left = `${Math.round(cardWidth * cfg.pct) - w / 2}px`;
      el.style.bottom = `${baseY}px`;
      el.innerHTML = getTreeSVG(h);
      stage.appendChild(el);
    });
  };

  // 7. Main animation loop (right-side entry & exit)
  const runCycle = async () => {
    buildAmbient();

    while (alive()) {
      if (stage) stage.remove();
      stage = document.createElement('div');
      stage.className = 'ats-stage';
      layer.appendChild(stage);

      const cardWidth = blueCard.offsetWidth || 600;

      // Step 1: plant and grow trees one by one on the right side
      const trees = treeConfigs.map(cfg => {
        const h = Math.round(cfg.height * S);
        const w = Math.round(h * 0.78);
        const x = Math.round(cardWidth * cfg.pct);
        const el = document.createElement('div');
        el.className = 'ats-grow-tree';
        el.style.left = `${x - w / 2}px`;
        el.style.bottom = `${baseY}px`;
        el.innerHTML = getTreeSVG(h);
        stage.appendChild(el);
        return { el, x, w, h };
      });

      for (const t of trees) {
        await wait(280);
        if (!alive()) return;
        t.el.classList.add('is-grown');
      }
      await wait(1200);
      if (!alive()) return;

      // Step 2: Santa enters from the right side facing left
      const sw = Math.round(58 * S), sh = Math.round(68 * S);
      const santa = document.createElement('div');
      santa.className = 'ats-lumber-santa is-walking';
      santa.style.bottom = `${baseY}px`;
      santa.style.width = `${sw}px`;
      santa.style.height = `${sh}px`;
      santa.style.setProperty('--dir', '-1');
      santa.innerHTML = `<div class="ats-santa-flip"><div class="ats-santa-inner">${getSantaSVG(sw, sh)}</div></div>`;
      stage.appendChild(santa);

      let currentX = cardWidth + 10;
      santa.style.left = `${currentX}px`;

      const moveSantaTo = async (targetX) => {
        const distance = Math.abs(targetX - currentX);
        const duration = Math.max(450, distance * 6.5);
        santa.style.setProperty('--dir', targetX <= currentX ? '-1' : '1');
        santa.classList.remove('is-chopping');
        santa.classList.add('is-walking');
        santa.style.transition = `left ${duration}ms linear`;
        void santa.offsetWidth;
        santa.style.left = `${targetX}px`;
        currentX = targetX;
        await wait(duration);
        santa.classList.remove('is-walking');
      };

      // Step 3: walk from rightmost tree to leftmost tree on the right side
      let giftIndex = 0;
      const orderedTrees = [...trees].reverse();
      for (const t of orderedTrees) {
        if (!alive()) return;
        await moveSantaTo(t.x - Math.round(sw * 0.12));

        // greet before the first chop
        if (giftIndex === 0) {
          const bubble = document.createElement('div');
          bubble.className = 'ats-bubble';
          bubble.textContent = 'Ho ho ho!';
          santa.appendChild(bubble);
          await wait(650);
          bubble.remove();
        }

        santa.classList.add('is-chopping');
        for (let hit = 0; hit < 3; hit++) {
          await wait(190);
          t.el.classList.remove('is-hit');
          void t.el.offsetWidth;
          t.el.classList.add('is-hit');
          spawnPuff(t.x + 4, baseY + 6 * S, ['#ffffff', '#c58a52', '#ffffff', '#16a34a']);
          await wait(170);
        }
        santa.classList.remove('is-chopping');

        // tree topples leftward and fades
        t.el.classList.remove('is-hit');
        t.el.classList.add('is-chopped');

        // present pops up on the stump
        const giftSize = Math.round(22 * S);
        const gift = document.createElement('div');
        gift.className = 'ats-gift';
        gift.style.left = `${t.x - giftSize / 2}px`;
        gift.style.bottom = `${baseY}px`;
        gift.innerHTML = getGiftSVG(giftSize, GIFT_COLORS[giftIndex % GIFT_COLORS.length]);
        setTimeout(() => stage && stage.appendChild(gift), 450);
        giftIndex++;
        await wait(650);
      }

      // Step 4: Santa turns around and exits back off the right edge
      await moveSantaTo(cardWidth + sw + 20);
      await wait(900);
      if (!alive()) return;
      stage.classList.add('is-fading');
      await wait(1000);
    }
  };

  if (reduceMotion) {
    renderStatic();
  } else {
    runCycle();
  }
})();
