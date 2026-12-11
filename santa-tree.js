(() => {
  if (!window.location.pathname.endsWith('view_candidate.php')) {
    console.warn('Not on view_candidate.php — skipping.');
    return;
  }

  // 1. Clean up any previous effects
  document
    .querySelectorAll(
      '.ats-card-snow-cap, .ats-card-snow-style, .ats-blue-snow-overlay, .ats-xmas-trees-layer, .ats-xmas-trees-style, .ats-santa-lumberjack-layer, .ats-santa-lumberjack-style'
    )
    .forEach(el => el.remove());

  // 2. Find the blue candidate header card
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

  const cardStyle = getComputedStyle(blueCard);
  if (cardStyle.position === 'static') {
    blueCard.style.position = 'relative';
  }
  blueCard.style.overflow = 'hidden';

  // Keep candidate text above decorative layer
  Array.from(blueCard.children).forEach(child => {
    if (getComputedStyle(child).position === 'static') {
      child.style.position = 'relative';
    }
    child.style.zIndex = '3';
  });

  // 3. Inject styles
  const style = document.createElement('style');
  style.className = 'ats-santa-lumberjack-style';
  style.textContent = `
    .ats-santa-lumberjack-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
      border-radius: inherit;
    }

    @keyframes atsOrnamentGlow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }

    @keyframes atsSantaWalkBob {
      0%, 100% { transform: translateY(0px) scaleX(var(--dir, 1)); }
      50% { transform: translateY(-3px) scaleX(var(--dir, 1)); }
    }

    @keyframes atsAxeChop {
      0%   { transform: rotate(-28deg); }
      45%  { transform: rotate(52deg); }
      100% { transform: rotate(-28deg); }
    }

    @keyframes atsChipBurst {
      0%   { transform: translate(0, 0) scale(1); opacity: 1; }
      100% { transform: translate(var(--dx), var(--dy)) scale(0.3); opacity: 0; }
    }

    .ats-grow-tree {
      position: absolute;
      bottom: -2px;
      transform-origin: bottom center;
      transform: scale(0);
      transition: transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.45s ease;
      filter: drop-shadow(0 2px 4px rgba(0, 20, 60, 0.25));
    }

    .ats-grow-tree.is-grown {
      transform: scale(1);
    }

    .ats-grow-tree.is-chopped {
      transition: transform 0.55s cubic-bezier(0.55, 0.06, 0.68, 0.19), opacity 0.5s ease 0.15s;
      transform: rotate(86deg) translateY(10px) scale(0.95);
      opacity: 0;
    }

    .ats-ornament-dot {
      animation: atsOrnamentGlow 1.6s ease-in-out infinite;
    }

    .ats-lumber-santa {
      position: absolute;
      bottom: -2px;
      left: -70px;
      width: 58px;
      height: 68px;
      transform-origin: bottom center;
      --dir: 1;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
    }

    .ats-lumber-santa.is-walking {
      animation: atsSantaWalkBob 0.32s ease-in-out infinite;
    }

    .ats-lumber-santa.is-chopping .ats-santa-axe-arm {
      animation: atsAxeChop 0.36s ease-in-out infinite;
    }

    .ats-santa-axe-arm {
      transform-origin: 34px 37px;
      transform: rotate(-18deg);
    }

    .ats-wood-chip {
      position: absolute;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #ffffff;
      animation: atsChipBurst 0.55s ease-out forwards;
    }
  `;
  document.head.appendChild(style);

  // 4. SVG Builders
  const getTreeSVG = (heightPx) => {
    const widthPx = Math.round(heightPx * 0.78);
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
        <polygon points="40,2 42.2,7.2 47.8,7.6 43.5,11.2 44.8,16.6 40,13.6 35.2,16.6 36.5,11.2 32.2,7.6 37.8,7.2" fill="#facc15" />
        <circle class="ats-ornament-dot" cx="31" cy="34" r="2.4" fill="#ef4444" />
        <circle class="ats-ornament-dot" cx="48" cy="36" r="2.2" fill="#fde047" />
        <circle class="ats-ornament-dot" cx="26" cy="56" r="2.6" fill="#38bdf8" />
        <circle class="ats-ornament-dot" cx="42" cy="53" r="2.5" fill="#f43f5e" />
        <circle class="ats-ornament-dot" cx="54" cy="58" r="2.4" fill="#facc15" />
        <circle class="ats-ornament-dot" cx="20" cy="79" r="2.8" fill="#fde047" />
        <circle class="ats-ornament-dot" cx="35" cy="76" r="2.7" fill="#ef4444" />
        <circle class="ats-ornament-dot" cx="50" cy="80" r="2.7" fill="#38bdf8" />
      </svg>
    `;
  };

  const getSantaSVG = () => `
    <svg width="58" height="68" viewBox="0 0 64 76" style="display:block; overflow:visible;">
      <!-- Boots -->
      <rect x="21" y="63" width="8" height="10" rx="2" fill="#1e293b" />
      <rect x="33" y="63" width="8" height="10" rx="2" fill="#1e293b" />
      <!-- Red coat -->
      <rect x="17" y="34" width="28" height="30" rx="10" fill="#dc2626" />
      <!-- Belt & buckle -->
      <rect x="17" y="48" width="28" height="5" fill="#1e293b" />
      <rect x="28" y="47" width="7" height="7" rx="1" fill="none" stroke="#facc15" stroke-width="2" />
      <!-- Face & beard -->
      <circle cx="31" cy="24" r="9" fill="#fed7aa" />
      <path d="M22,25 Q31,39 40,25 Q37,33 31,34 Q25,33 22,25 Z" fill="#ffffff" />
      <circle cx="34" cy="22" r="1.3" fill="#1e293b" />
      <!-- Santa Hat -->
      <path d="M21,19 Q31,4 42,18 Z" fill="#dc2626" />
      <rect x="20" y="17" width="22" height="4.5" rx="2.2" fill="#ffffff" />
      <circle cx="43" cy="17" r="3.2" fill="#ffffff" />
      <!-- Swinging Arm + Axe -->
      <g class="ats-santa-axe-arm">
        <rect x="31" y="35" width="16" height="6" rx="3" fill="#b91c1c" />
        <circle cx="47" cy="38" r="3" fill="#ffffff" />
        <!-- Axe handle -->
        <rect x="46" y="16" width="3.5" height="27" rx="1.5" fill="#92400e" />
        <!-- Axe blade -->
        <path d="M49,16 L59,13 L59,24 L49,21 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1" />
      </g>
    </svg>
  `;

  // 5. Setup stage
  const layer = document.createElement('div');
  layer.className = 'ats-santa-lumberjack-layer';
  blueCard.appendChild(layer);

  const wait = (ms) => new Promise(res => setTimeout(res, ms));

  const spawnPuff = (xPx) => {
    for (let i = 0; i < 7; i++) {
      const chip = document.createElement('span');
      chip.className = 'ats-wood-chip';
      chip.style.left = `${xPx}px`;
      chip.style.bottom = '14px';
      chip.style.setProperty('--dx', `${(Math.random() * 44 - 22).toFixed(0)}px`);
      chip.style.setProperty('--dy', `${-(Math.random() * 26 + 8).toFixed(0)}px`);
      layer.appendChild(chip);
      setTimeout(() => chip.remove(), 600);
    }
  };

  // Tree positions across the card
  const treeConfigs = [
    { pct: 0.24, height: 58 },
    { pct: 0.42, height: 72 },
    { pct: 0.60, height: 64 },
    { pct: 0.78, height: 78 },
  ];

  let active = true;

  const runCycle = async () => {
    while (active && document.body.contains(layer)) {
      layer.innerHTML = '';
      const cardWidth = blueCard.offsetWidth || 600;

      // Step 1: Plant & grow trees one by one from small to big
      const trees = treeConfigs.map(cfg => {
        const el = document.createElement('div');
        el.className = 'ats-grow-tree';
        const x = Math.round(cardWidth * cfg.pct);
        el.style.left = `${x}px`;
        el.innerHTML = getTreeSVG(cfg.height);
        layer.appendChild(el);
        return { el, x };
      });

      for (const t of trees) {
        await wait(260);
        t.el.classList.add('is-grown');
      }

      await wait(1100);

      // Step 2: Santa enters from the left
      const santa = document.createElement('div');
      santa.className = 'ats-lumber-santa is-walking';
      santa.innerHTML = getSantaSVG();
      layer.appendChild(santa);

      let currentX = -65;
      santa.style.left = `${currentX}px`;

      const moveSantaTo = async (targetX) => {
        const distance = Math.abs(targetX - currentX);
        const duration = Math.max(450, distance * 6.5);
        santa.style.setProperty('--dir', targetX >= currentX ? '1' : '-1');
        santa.classList.remove('is-chopping');
        santa.classList.add('is-walking');
        santa.style.transition = `left ${duration}ms linear`;
        santa.style.left = `${targetX}px`;
        currentX = targetX;
        await wait(duration);
        santa.classList.remove('is-walking');
      };

      // Step 3: Santa walks to each tree and chops it down
      for (const t of trees) {
        if (!document.body.contains(layer)) return;
        await moveSantaTo(t.x - 36);

        // Chop twice
        santa.classList.add('is-chopping');
        await wait(380);
        spawnPuff(t.x + 12);
        await wait(380);
        spawnPuff(t.x + 16);
        santa.classList.remove('is-chopping');

        // Tree falls down
        t.el.classList.add('is-chopped');
        await wait(450);
      }

      // Step 4: Santa walks off to the right, then restart loop
      await moveSantaTo(cardWidth + 70);
      await wait(700);
    }
  };

  runCycle();
})();
