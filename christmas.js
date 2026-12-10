(() => {
  const OVERLAY_ID = 'yuvi-sidebar-frost-standalone';

  // Clean up any previous run
  if (window.stopSidebarFrost) window.stopSidebarFrost();

  function findSidebar() {
    const selectors = ['aside', '[class*="sidebar" i]', '[id*="sidebar" i]', 'nav'];
    const candidates = [...document.querySelectorAll(selectors.join(','))];

    let best = null;
    let bestScore = -Infinity;

    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.width > 420 || r.height < 300) continue;
      if (r.left > 80) continue;

      const score = r.height * 2 - r.left * 5;
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  const sidebar = findSidebar();
  if (!sidebar) {
    console.warn('[Frost] Could not auto-detect sidebar.');
    return;
  }

  // Save original sidebar styles so stopSidebarFrost() can restore them
  const prevBg = sidebar.style.background;
  const prevBgColor = sidebar.style.backgroundColor;
  const prevBorderRight = sidebar.style.borderRight;

  // Force deeper obsidian dark tone
  sidebar.style.setProperty(
    'background',
    'linear-gradient(180deg, #04060c 0%, #070a12 52%, #03050a 100%)',
    'important'
  );
  sidebar.style.setProperty('background-color', '#05070e', 'important');
  sidebar.style.setProperty('border-right', '1px solid rgba(185, 225, 255, 0.14)', 'important');

  const host = document.createElement('div');
  host.id = OVERLAY_ID;
  Object.assign(host.style, {
    position: 'fixed',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: '99999'
  });

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    display: 'block',
    width: '100%',
    height: '100%'
  });

  const sheen = document.createElement('div');
  Object.assign(sheen.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    boxShadow: 'inset 0 0 30px rgba(165, 215, 255, 0.14), inset 0 1px 0 rgba(220, 240, 255, 0.2)'
  });

  host.appendChild(canvas);
  host.appendChild(sheen);
  document.body.appendChild(host);

  const ctx = canvas.getContext('2d');
  const rand = (min, max) => Math.random() * (max - min) + min;

  // Crack loop timing (ms)
  const GROW_MS = 20000;
  const HOLD_MS = 1000;
  const FADE_MS = 1600;
  const TOTAL_MS = GROW_MS + HOLD_MS + FADE_MS;

  let width = 1;
  let height = 1;
  let crackSegments = [];
  let rimePatches = [];
  let snowflakes = [];
  let maxOrder = 1;
  let cycleStart = performance.now();
  let cycleIndex = 0;
  let rafId = null;

  // Pre-defined ornaments for the little Christmas tree (relative offsets)
  const treeLights = [
    { dx: -4, dy: -36, color: '#ff4d6d', phase: 0.2 },
    { dx: 5,  dy: -31, color: '#ffd166', phase: 1.4 },
    { dx: -9, dy: -24, color: '#4cc9f0', phase: 2.6 },
    { dx: 2,  dy: -22, color: '#ff595e', phase: 3.8 },
    { dx: 10, dy: -19, color: '#80ed99', phase: 0.9 },
    { dx: -13, dy: -12, color: '#ffd166', phase: 2.1 },
    { dx: -2, dy: -10, color: '#f72585', phase: 4.5 },
    { dx: 9,  dy: -9,  color: '#4cc9f0', phase: 5.2 }
  ];

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Draws a crisp, festive little Christmas tree in the bottom-right above the profile footer.
   */
  function drawChristmasTree(now) {
    const cx = width - 34;   // tucked cleanly on the right side
    const baseY = height - 68; // sits just above the bottom user profile bar

    ctx.save();

    // Soft snow mound under the tree
    const snowGrad = ctx.createRadialGradient(cx, baseY + 3, 2, cx, baseY + 3, 28);
    snowGrad.addColorStop(0, 'rgba(220, 240, 255, 0.35)');
    snowGrad.addColorStop(1, 'rgba(220, 240, 255, 0)');
    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 3, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(cx - 3.5, baseY - 7, 7, 9);

    // 3 layered frosted pine tiers
    const tiers = [
      { topY: baseY - 29, botY: baseY - 6,  halfW: 21 },
      { topY: baseY - 41, botY: baseY - 19, halfW: 16.5 },
      { topY: baseY - 52, botY: baseY - 32, halfW: 11.5 }
    ];

    for (const tier of tiers) {
      const grad = ctx.createLinearGradient(cx, tier.topY, cx, tier.botY);
      grad.addColorStop(0, '#1b6b46');
      grad.addColorStop(1, '#0d3b27');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, tier.topY);
      ctx.lineTo(cx - tier.halfW, tier.botY);
      ctx.lineTo(cx + tier.halfW, tier.botY);
      ctx.closePath();
      ctx.fill();

      // Subtle icy snow rim along the pine edges
      ctx.strokeStyle = 'rgba(215, 240, 255, 0.38)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Twinkling Christmas ornaments / fairy lights
    for (const light of treeLights) {
      const pulse = 0.55 + 0.45 * Math.sin(now * 0.004 + light.phase);
      ctx.save();
      ctx.shadowColor = light.color;
      ctx.shadowBlur = 6 * pulse;
      ctx.globalAlpha = 0.55 + 0.45 * pulse;
      ctx.fillStyle = light.color;
      ctx.beginPath();
      ctx.arc(cx + light.dx, baseY + light.dy, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing gold star on top
    const starPulse = 0.7 + 0.3 * Math.sin(now * 0.0035);
    ctx.save();
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 10 * starPulse;
    ctx.fillStyle = '#ffe082';
    drawStar(cx, baseY - 54, 5, 5.5, 2.3);
    ctx.restore();

    ctx.restore();
  }

  function randomEdgeRoot() {
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) return { x: rand(0, width), y: 0, angle: rand(Math.PI * 0.22, Math.PI * 0.78) };
    if (edge === 1) return { x: width, y: rand(0, height), angle: rand(Math.PI * 0.68, Math.PI * 1.32) };
    if (edge === 2) return { x: rand(0, width), y: height, angle: rand(-Math.PI * 0.78, -Math.PI * 0.22) };
    return { x: 0, y: rand(0, height), angle: rand(-Math.PI * 0.32, Math.PI * 0.32) };
  }

  function buildIceCrack(x, y, angle, segLen, stepsLeft, depth, alpha, order, targetAngle) {
    if (stepsLeft <= 0 || depth > 3 || segLen < 4.5) return;

    const drift = targetAngle !== null ? (targetAngle - angle) * 0.22 : 0;
    const nextAngle = angle + drift + rand(-0.32, 0.32);

    const endX = x + Math.cos(nextAngle) * segLen;
    const endY = y + Math.sin(nextAngle) * segLen;

    crackSegments.push({
      x1: x,
      y1: y,
      x2: endX,
      y2: endY,
      width: Math.max(0.45, (3.4 - depth) * 0.44 * Math.max(0.45, stepsLeft / 12)),
      alpha,
      order
    });
    if (order + 1 > maxOrder) maxOrder = order + 1;

    if (endX < -10 || endX > width + 10 || endY < -10 || endY > height + 10) return;

    buildIceCrack(
      endX,
      endY,
      nextAngle,
      segLen * rand(0.9, 1.03),
      stepsLeft - 1,
      depth,
      alpha * 0.96,
      order + 0.45,
      targetAngle
    );

    if (depth < 3 && Math.random() < 0.34) {
      const sign = Math.random() < 0.5 ? -1 : 1;
      const forkAngle = nextAngle + sign * rand(0.7, 1.15);
      buildIceCrack(
        endX,
        endY,
        forkAngle,
        segLen * rand(0.55, 0.8),
        Math.max(3, Math.floor(stepsLeft * 0.55)),
        depth + 1,
        alpha * 0.72,
        order + 0.65,
        null
      );
    }

    if (depth < 2 && Math.random() < 0.22) {
      const sign = Math.random() < 0.5 ? -1 : 1;
      const splinterAngle = nextAngle + sign * rand(1.0, 1.45);
      crackSegments.push({
        x1: endX,
        y1: endY,
        x2: endX + Math.cos(splinterAngle) * rand(6, 15),
        y2: endY + Math.sin(splinterAngle) * rand(6, 15),
        width: 0.45,
        alpha: alpha * 0.5,
        order: order + 0.8
      });
    }
  }

  function generateFrozenCracks() {
    crackSegments = [];
    rimePatches = [];
    maxOrder = 1;

    const longCount = Math.floor(rand(4, 6));
    for (let i = 0; i < longCount; i++) {
      const root = randomEdgeRoot();
      rimePatches.push({ x: root.x, y: root.y, r: rand(42, 74) });
      buildIceCrack(
        root.x,
        root.y,
        root.angle,
        rand(18, 28),
        Math.floor(rand(15, 20)),
        0,
        rand(0.55, 0.82),
        rand(0, 0.5),
        root.angle
      );
    }

    const shortCount = Math.floor(rand(2, 4));
    for (let i = 0; i < shortCount; i++) {
      const root = randomEdgeRoot();
      rimePatches.push({ x: root.x, y: root.y, r: rand(30, 56) });
      buildIceCrack(
        root.x,
        root.y,
        root.angle,
        rand(13, 21),
        Math.floor(rand(7, 11)),
        0,
        rand(0.38, 0.62),
        rand(0.2, 0.8),
        root.angle
      );
    }
  }

  function generateSnowfall() {
    snowflakes = [];
    const count = 95;
    for (let i = 0; i < count; i++) {
      const layer = Math.random();
      const r = layer < 0.55 ? rand(0.9, 1.8) : layer < 0.88 ? rand(1.9, 3.0) : rand(3.1, 4.4);
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        vy: 0.35 + layer * 1.15,
        swayAmp: rand(0.25, 0.85),
        swaySpeed: rand(0.01, 0.03),
        phase: rand(0, Math.PI * 2),
        alpha: 0.35 + layer * 0.55,
        isSoft: layer > 0.72
      });
    }
  }

  function syncBounds(regen = false) {
    const r = sidebar.getBoundingClientRect();
    host.style.left = r.left + 'px';
    host.style.top = r.top + 'px';
    host.style.width = r.width + 'px';
    host.style.height = r.height + 'px';

    const newW = Math.max(1, Math.floor(r.width));
    const newH = Math.max(1, Math.floor(r.height));
    if (regen || Math.abs(newW - width) > 2 || Math.abs(newH - height) > 2) {
      width = newW;
      height = newH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      generateFrozenCracks();
      generateSnowfall();
    }
  }

  const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);

  function render(now) {
    syncBounds(false);

    const totalElapsed = now - cycleStart;
    const currentCycle = Math.floor(totalElapsed / TOTAL_MS);
    if (currentCycle !== cycleIndex) {
      cycleIndex = currentCycle;
      generateFrozenCracks();
    }

    const t = totalElapsed % TOTAL_MS;
    let growth = 1;
    let globalAlpha = 1;

    if (t < GROW_MS) {
      growth = easeOutQuad(t / GROW_MS);
    } else if (t < GROW_MS + HOLD_MS) {
      growth = 1;
    } else {
      growth = 1;
      globalAlpha = 1 - (t - GROW_MS - HOLD_MS) / FADE_MS;
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Frosted rime haze at random roots
    for (let i = 0; i < rimePatches.length; i++) {
      const rp = rimePatches[i];
      const radius = rp.r * (0.25 + 0.75 * growth);
      const grad = ctx.createRadialGradient(rp.x, rp.y, 1, rp.x, rp.y, radius);
      grad.addColorStop(0, `rgba(195, 232, 255, ${(0.15 * globalAlpha).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(165, 215, 255, ${(0.04 * globalAlpha).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(165, 215, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Crisp long ice cracks
    const activeOrder = growth * maxOrder;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.shadowColor = 'rgba(165, 220, 255, 0.75)';
    ctx.shadowBlur = 4;

    for (let i = 0; i < crackSegments.length; i++) {
      const seg = crackSegments[i];
      const p = Math.max(0, Math.min(1, activeOrder - seg.order));
      if (p <= 0) continue;

      const curX = seg.x1 + (seg.x2 - seg.x1) * p;
      const curY = seg.y1 + (seg.y2 - seg.y1) * p;
      const a = seg.alpha * globalAlpha;

      ctx.strokeStyle = `rgba(228, 245, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = seg.width;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(curX, curY);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Little glowing Christmas tree
    drawChristmasTree(now);

    // 4. Continuous layered snowfall
    for (let i = 0; i < snowflakes.length; i++) {
      const f = snowflakes[i];
      f.phase += f.swaySpeed;
      f.y += f.vy;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > height + f.r + 2) {
        f.y = -f.r - 2;
        f.x = Math.random() * width;
      }
      if (f.x < -f.r - 2) f.x = width + f.r;
      if (f.x > width + f.r + 2) f.x = -f.r;

      if (f.isSoft) {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(220, 240, 255, ${(f.alpha * 0.55).toFixed(3)})`);
        g.addColorStop(1, 'rgba(220, 240, 255, 0)');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha.toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(render);
  }

  window.stopSidebarFrost = () => {
    if (rafId) cancelAnimationFrame(rafId);
    const el = document.getElementById(OVERLAY_ID);
    if (el) el.remove();
    sidebar.style.background = prevBg;
    sidebar.style.backgroundColor = prevBgColor;
    sidebar.style.borderRight = prevBorderRight;
  };

  syncBounds(true);
  rafId = requestAnimationFrame(render);
})();
(() => {
  // Clean up any previous run or pending timer
  if (window.__santaOnceTimer) clearTimeout(window.__santaOnceTimer);
  if (window.__santaSnowInterval) clearInterval(window.__santaSnowInterval);
  ['santa-sleigh-navbar', 'santa-skater-container', 'santa-navbar-overlay', 'santa-once-style'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  const greetingEl = document.getElementById('ai-greeting-container');
  const prevGreetingDisplay = greetingEl ? greetingEl.style.display : '';
  const prevGreetingVisibility = greetingEl ? greetingEl.style.visibility : '';

  function hideGreeting() {
    if (!greetingEl) return;
    greetingEl.style.visibility = 'hidden';
    greetingEl.style.opacity = '0';
    greetingEl.style.transition = 'opacity 0.25s ease';
  }

  function showGreeting() {
    if (!greetingEl) return;
    greetingEl.style.visibility = prevGreetingVisibility || 'visible';
    greetingEl.style.opacity = '1';
    greetingEl.style.display = prevGreetingDisplay;
  }

  const durationMs = 8000; // Single pass duration (8 seconds)
  const delayMs = Math.floor(Math.random() * (20000 - 5000 + 1)) + 5000;
  console.log(`[Santa] Scheduled once in ${(delayMs / 1000).toFixed(1)}s...`);

  window.__santaOnceTimer = setTimeout(() => {
    const style = document.createElement('style');
    style.id = 'santa-once-style';
    style.textContent = `
      @keyframes santaOnePass {
        0% { transform: translateX(-240px); }
        100% { transform: translateX(calc(100vw + 40px)); }
      }
      @keyframes navSnowDropOnce {
        0% { transform: translateY(-5px) translateX(0) rotate(0deg); opacity: 0.95; }
        100% { transform: translateY(58px) translateX(14px) rotate(180deg); opacity: 0; }
      }
      #santa-navbar-overlay {
        position: fixed;
        top: 0;
        left: 250px;
        width: calc(100vw - 250px);
        height: 60px;
        pointer-events: none;
        z-index: 999999;
        overflow: hidden;
      }
      #santa-gif-sleigh {
        position: absolute;
        top: 4px;
        left: 0;
        height: 52px;
        width: auto;
        mix-blend-mode: multiply;
        animation: santaOnePass ${durationMs}ms linear 1 forwards;
      }
      .navbar-snow {
        position: absolute;
        color: #7cc4ff;
        text-shadow: 0 0 3px #ffffff, 0 0 6px #bae0ff;
        user-select: none;
        pointer-events: none;
        animation: navSnowDropOnce linear forwards;
      }
    `;
    document.head.appendChild(style);

    const overlay = document.createElement('div');
    overlay.id = 'santa-navbar-overlay';

    const sleigh = document.createElement('img');
    sleigh.id = 'santa-gif-sleigh';
    sleigh.src = 'https://ats.ardon.in/logo/Gemini_Generated_Gif_srczlgsrczlgsrcz.gif';
    overlay.appendChild(sleigh);

    document.body.appendChild(overlay);
    hideGreeting();

    const flakes = ['❄', '❅', '❆', '•'];
    window.__santaSnowInterval = setInterval(() => {
      const snow = document.createElement('div');
      snow.className = 'navbar-snow';
      snow.textContent = flakes[Math.floor(Math.random() * flakes.length)];
      snow.style.fontSize = `${Math.random() * 7 + 8}px`;
      snow.style.left = `${Math.random() * 100}%`;
      snow.style.animationDuration = `${Math.random() * 1.2 + 1.1}s`;
      overlay.appendChild(snow);
      setTimeout(() => snow.remove(), 2400);
    }, 100);

    // Clean up and restore greeting after the single pass completes
    setTimeout(() => {
      clearInterval(window.__santaSnowInterval);
      overlay.remove();
      style.remove();
      showGreeting();
    }, durationMs + 400);
  }, delayMs);
})();
