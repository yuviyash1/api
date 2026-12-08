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
  const GROW_MS = 9500;
  const HOLD_MS = 3200;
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

  /**
   * Layered snowfall: background fine flakes + midground + larger foreground flakes with sway.
   */
  function generateSnowfall() {
    snowflakes = [];
    const count = 95;
    for (let i = 0; i < count; i++) {
      const layer = Math.random(); // 0..1 depth
      const r = layer < 0.55 ? rand(0.9, 1.8) : layer < 0.88 ? rand(1.9, 3.0) : rand(3.1, 4.4);
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        vy: 0.35 + layer * 1.15,        // larger foreground flakes fall faster
        swayAmp: rand(0.25, 0.85),      // gentle side-to-side breeze
        swaySpeed: rand(0.01, 0.03),
        phase: rand(0, Math.PI * 2),
        alpha: 0.35 + layer * 0.55,
        isSoft: layer > 0.72            // soft radial glow for closer flakes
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

    // 3. Continuous layered snowfall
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
