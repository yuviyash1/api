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

  const durationMs = 30000; // Single pass duration (8 seconds)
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
