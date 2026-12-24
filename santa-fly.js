/* Santa Ride: Search + View Candidate pages. Click-through; Alt+S hides or shows him. */
(function () {
  'use strict';
  if (window.__santaRide) return;
  window.__santaRide = true;

  var CFG = {
    img: 'https://ats.ardon.in/logo/Gemini_Generated_Gif_srczlgsrczlgsrcz.gif',
    facesRight: true,   // set to false if Santa flies backwards
    width: 170,         // px
    speed: 230,         // px per second
    gifSpeed: 1.3,      // leg movement: 1 = the GIF's own pace, higher = faster
    whiteCutoff: 232,   // lower it if a white halo remains; raise it if pale parts vanish
    firstWait: [10, 20], // seconds before the first crossing
    nextWait: [10, 15],  // seconds between crossings, counted after Santa leaves
    z: 2147483647       // highest possible: in front of every overlay and pop-up
  };

  function log(msg) { console.log('%c🎅 Santa%c ' + msg, 'background:#dc2626;color:#fff;border-radius:4px;padding:2px 6px;font-weight:bold', ''); }

  // Make the white around Santa transparent. Only white connected to the frame edge is
  // removed, so the beard and fur trim inside his outline stay.
  function cutWhite(ctx, w, h) {
    var im = ctx.getImageData(0, 0, w, h), d = im.data, seen = new Uint8Array(w * h), stack = [], x, y;
    function visit(i) {
      if (seen[i]) return;
      var k = i * 4, lo = Math.min(d[k], d[k+1], d[k+2]), hi = Math.max(d[k], d[k+1], d[k+2]);
      if (d[k+3] < 20 || (lo >= CFG.whiteCutoff && hi - lo < 24)) { seen[i] = 1; stack.push(i); }
      else if (lo > 190 && hi - lo < 40) { seen[i] = 1; d[k+3] = Math.min(d[k+3], (CFG.whiteCutoff - lo) * 6); } // soften edge
    }
    for (x = 0; x < w; x++) { visit(x); visit((h - 1) * w + x); }
    for (y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
    while (stack.length) {
      var i = stack.pop(); d[i*4+3] = 0;
      if (i % w) visit(i - 1);
      if (i % w < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < w * (h - 1)) visit(i + w);
    }
    ctx.putImageData(im, 0, 0);
  }

  // Returns an element that plays the GIF with the white removed
  function makeSanta() {
    var fallback = new Image();
    fallback.alt = '';
    if (!window.ImageDecoder) {          // older browsers: blend the white away
      fallback.src = CFG.img; fallback.style.mixBlendMode = 'multiply';
      return { el: fallback, blend: true };
    }
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%';
    var ctx = canvas.getContext('2d');
    fetch(CFG.img).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(async function (buf) {
      var dec = new ImageDecoder({ data: buf, type: 'image/gif' });
      await dec.tracks.ready; await dec.completed;
      var frames = [], n = dec.tracks.selectedTrack.frameCount;
      for (var i = 0; i < n; i++) {
        var f = (await dec.decode({ frameIndex: i })).image;
        var w = Math.min(f.displayWidth, CFG.width * 2), h = Math.round(f.displayHeight * w / f.displayWidth);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(f, 0, 0, w, h); cutWhite(cx, w, h);
        frames.push({ c: c, ms: (f.duration || 100000) / 1000 });
        f.close();
      }
      canvas.width = frames[0].c.width; canvas.height = frames[0].c.height;
      var total = frames.reduce(function (t, f) { return t + f.ms; }, 0), shown = -1, start = null;
      console.info('Santa GIF: ' + n + ' frames, ' + Math.round(n * 1000 / total) + ' per second');
      (function play(now) {
        requestAnimationFrame(play);
        if (start === null) start = now || 0;
        var t = (((now || 0) - start) * CFG.gifSpeed) % total, i = 0;
        while (i < n - 1 && t >= frames[i].ms) t -= frames[i++].ms;
        if (i === shown) return;
        shown = i;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(frames[i].c, 0, 0);
      })();
      log('GIF loaded and ready.');
    }).catch(function (e) {
      console.warn('Santa: could not process the GIF, showing it as a plain image.', e);
      fallback.onerror = function () { console.error('Santa: GIF did not load: ' + CFG.img); };
      fallback.src = CFG.img; fallback.style.mixBlendMode = 'multiply';
      canvas.replaceWith(fallback);
    });
    return { el: canvas, blend: false };
  }

  function init() {
    var isView = !!document.getElementById('candidate-header-panel');
    var isSearch = !!document.getElementById('searchForm');
    if (!isView && !isSearch) { log('not a Search or View Candidate page, staying home.'); return; }
    log('Ho ho ho! Loaded on the ' + (isView ? 'View Candidate' : 'Search') + ' page.');

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var on = !reduce;
    if (reduce) log('hidden because this device asks for reduced motion. Press Alt+S to show him.');

    var css = document.createElement('style');
    css.textContent =
      '.sr-layer{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:' + CFG.z + '}' +
      '.sr-santa{position:absolute;left:0;top:0;will-change:transform}' +
      '.sr-santa img{display:block;width:100%}' +
      '.sr-bit{position:absolute;pointer-events:none;will-change:transform,opacity}' +
      '.sr-say{position:absolute;white-space:nowrap;background:#fff;color:#991b1b;border:2px solid #dc2626;' +
      'border-radius:14px;padding:4px 10px;font:700 12px system-ui,sans-serif;box-shadow:0 4px 12px #0003;' +
      'opacity:0;transition:opacity .3s}';
    document.head.appendChild(css);

    var layer = document.createElement('div'); layer.className = 'sr-layer'; layer.setAttribute('aria-hidden', 'true');
    var santa = document.createElement('div'); santa.className = 'sr-santa'; santa.style.width = CFG.width + 'px';
    var art = makeSanta(); santa.appendChild(art.el);
    if (art.blend) santa.style.mixBlendMode = 'multiply';
    var say = document.createElement('div'); say.className = 'sr-say';
    layer.appendChild(santa); layer.appendChild(say);
    document.body.appendChild(layer);

    var W = function () { return innerWidth; }, H = function () { return innerHeight; };
    var pos = { x: -CFG.width, y: H() * 0.25 }, dir = 1, seg = null, scene = 0, last = 0, trail = 0, sayUntil = 0, raf = 0, tilt = 0;

    // Current on-screen box of an element (the page scrolls inside <main>, so measure live)
    function box(sel) {
      var el = document.querySelector(sel);
      if (!el) return null;
      var r = el.getBoundingClientRect();
      return (r.width && r.bottom > 80 && r.top < H() - 40) ? r : null;
    }
    function speak(text) { say.textContent = text; say.style.opacity = 1; sayUntil = performance.now() + 2600; }

    function bit(ch, x, y, size, dx, dy, ms) {
      var e = document.createElement('span'); e.className = 'sr-bit'; e.textContent = ch;
      e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;font-size:' + size + 'px;color:#fbbf24';
      layer.appendChild(e);
      if (!e.animate) { setTimeout(function () { e.remove(); }, ms); return; }
      e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
                 { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(200deg)', opacity: 0 }],
                { duration: ms, easing: 'ease-in' }).onfinish = function () { e.remove(); };
    }
    function dropGifts(n) {
      for (var i = 0; i < n; i++) setTimeout(function () {
        if (on) bit(['🎁', '🍬', '⭐'][Math.random() * 3 | 0], pos.x + CFG.width / 2, pos.y + 40, 24,
                    Math.random() * 80 - 40, 160 + Math.random() * 90, 1600);
      }, i * 220);
    }

    function between(r) { return r[0] + Math.random() * (r[1] - r[0]); }
    var wait = between(CFG.firstWait);
    var TOP = 24; // flight paths never go above this, so Santa never slides along the edge

    // Hide everything that would overlap the sidebar, so Santa passes "behind" it
    function sidebarEdge() {
      var el = document.querySelector('aside');
      var right = el ? Math.max(0, el.getBoundingClientRect().right) : 0;
      return right < W() / 2 ? right : 0;   // never let a wide panel hide him
    }
    var lastEdge = -1;
    function clip() {
      var edge = sidebarEdge();
      if (edge !== lastEdge) { lastEdge = edge; layer.style.clipPath = 'inset(0 0 0 ' + edge + 'px)'; }
    }
    santa.style.visibility = 'hidden';

    // One full crossing, from off one side of the screen to off the other
    function crossing(style, sel, text) {
      var fromLeft = Math.random() < 0.5, left = sidebarEdge();
      var x0 = fromLeft ? left - CFG.width : W(), x1 = fromLeft ? W() : left - CFG.width;
      var r = sel && box(sel), done = false;
      var R = Math.max(40, Math.min(100, H() / 7));
      // Height each style needs above (up) and below (down) its base line
      var up = { wave: 80, ride: 10, gift: 0, loop: 0 }[style];
      var down = { wave: 80, ride: 0, gift: 100, loop: R * 2 }[style];
      var lo = TOP + up, hi = Math.max(lo, H() - 130 - down);
      var y0 = lo + Math.random() * (hi - lo);
      if (r && style === 'ride') y0 = r.top - CFG.width * 0.5;
      if (r && style === 'gift') y0 = r.top - 120;
      y0 = Math.max(lo, Math.min(hi, y0));
      var aim = r ? r.left + r.width / 2 - CFG.width / 2 : (left + W() - CFG.width) / 2;
      var mark = Math.max(0.25, Math.min(0.75, (aim - x0) / (x1 - x0)));
      return { t: 0, dur: Math.max(4, Math.abs(x1 - x0) / CFG.speed) + (style === 'loop' ? 2 : 0),
        start: function () { dir = fromLeft ? 1 : -1; pos = { x: x0, y: y0 }; tilt = 0; },
        at: function (t) {
          var x = x0 + (x1 - x0) * t, y = y0;
          if (style === 'wave') y += Math.sin(t * Math.PI * 3) * 80;
          if (style === 'ride') y -= (1 - Math.cos(t * Math.PI * 12)) * 5;
          if (style === 'gift') y += Math.min(100, Math.pow((t - mark) * 2, 2) * 90);
          if (style === 'loop') {       // base line is the top of the loop
            var k = Math.max(0, Math.min(1, (t - 0.35) / 0.3)), a = k * Math.PI * 2;
            x += (fromLeft ? 1 : -1) * Math.sin(a) * R;
            y += R * 2 - (1 - Math.cos(a)) * R;
          }
          if (!done && t >= mark) { done = true; speak(text); if (style === 'gift') dropGifts(6); }
          return { x: x, y: y };
        } };
    }

    var scenes = isView ? [
      ['gift', '#candidate-header-panel h1', 'A gift of a candidate? 🎁'],
      ['wave', null, 'Ho ho ho!'],
      ['ride', '#candidate-header-panel', 'Sleigh-riding your pipeline!'],
      ['loop', null, 'Wheee! 🎄'],
      ['gift', '[title="Search & Verify Contact"]', 'Contacts, delivered! 📬'],
      ['ride', '#ai-summary-card', 'Checking it twice... ✅']
    ] : [
      ['gift', '#searchForm', 'Who is on your wish list?'],
      ['wave', null, 'Ho ho ho!'],
      ['ride', '#searchForm', 'Dashing through the profiles!'],
      ['loop', null, 'Wheee! 🎄'],
      ['ride', '#search-results-container', 'Making a list... 📜'],
      ['gift', '#search-results-container', 'Happy sourcing! 🎄']
    ];

    function nextSegment() {
      var sc = scenes[scene++ % scenes.length];
      log('flying in now (' + sc[0] + '): ' + sc[2]);
      return crossing.apply(null, sc);
    }

    // Other overlays may be added later with the same z-index; stay last so Santa is on top
    function toFront() { if (document.body.lastElementChild !== layer) document.body.appendChild(layer); }
    setInterval(toFront, 1000);
    log('first flight in ' + Math.round(wait) + ' seconds.');

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      if (!seg) {
        wait -= dt;
        if (wait > 0) return;
        toFront(); seg = nextSegment(); seg.start(); santa.style.visibility = '';
      }
      seg.t = Math.min(1, seg.t + dt / seg.dur);
      var p = seg.at(seg.t), dx = p.x - pos.x, dy = p.y - pos.y;
      pos = p;
      var aimTilt = Math.max(-18, Math.min(18, Math.atan2(dy, Math.abs(dx) || 1) * 180 / Math.PI)) * dir;
      tilt += (aimTilt - tilt) * 0.15;
      clip();
      santa.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0) rotate(' + tilt + 'deg) scaleX(' +
                              (CFG.facesRight ? dir : -dir) + ')';
      say.style.left = Math.max(8, Math.min(W() - say.offsetWidth - 8, pos.x + 20)) + 'px';
      say.style.top = Math.max(4, pos.y - 30) + 'px';
      if (now > sayUntil) say.style.opacity = 0;
      if (now - trail > 90) {
        trail = now;
        bit(Math.random() < 0.5 ? '✦' : '❄', pos.x + (dir > 0 ? 10 : CFG.width - 20),
            pos.y + 30 + Math.random() * 40, 9 + Math.random() * 9, -dir * 30, 40, 900);
      }
      if (seg.t >= 1) {
        seg = null; wait = between(CFG.nextWait);
        santa.style.visibility = 'hidden'; say.style.opacity = 0;
        log('left the screen. Back in ' + Math.round(wait) + ' seconds.');
      }
    }

    function apply() {
      layer.style.display = on ? '' : 'none';
      cancelAnimationFrame(raf); last = 0;
      if (on && !document.hidden) raf = requestAnimationFrame(frame);
    }
    document.addEventListener('keydown', function (e) { if (e.altKey && e.code === 'KeyS') { e.preventDefault(); on = !on; apply(); } });
    document.addEventListener('visibilitychange', apply);
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
