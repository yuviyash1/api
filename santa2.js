(() => {
  if (!window.location.pathname.endsWith('search.php')) {
    console.warn('Not on search.php — skipping.');
    return;
  }

  const santaUrl = 'https://ats.ardon.in/logo/santa.gif';

  // 1. Clean up any previously added Santas
  document.querySelectorAll('.santa-outside-icon, .santa-badge-icon, .santa-blend-wrap').forEach(el => el.remove());

  // 2. Find the inner element with "Today Sourced:"
  const textEl = Array.from(document.querySelectorAll('div, span, p'))
    .reverse()
    .find(el => el.textContent.includes('Today Sourced:') && el.children.length <= 3);

  if (!textEl) {
    console.error('Could not find the "Today Sourced:" element.');
    return;
  }

  // 3. Walk up until parentElement is the common header row containing "Search Candidates"
  let todayContainer = textEl;
  while (
    todayContainer.parentElement &&
    !todayContainer.parentElement.textContent.includes('Search Candidates')
  ) {
    todayContainer = todayContainer.parentElement;
  }

  const headerRow = todayContainer.parentElement;
  if (!headerRow) {
    console.error('Could not locate the header row.');
    return;
  }

  headerRow.style.display = 'flex';
  headerRow.style.alignItems = 'center';

  // 4. Sample the real visible background color behind the header row
  const getEffectiveBg = (el) => {
    let curr = el;
    while (curr) {
      const bg = getComputedStyle(curr).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        return bg;
      }
      curr = curr.parentElement;
    }
    return '#f4f6f9';
  };

  const parentBg = getEffectiveBg(headerRow);

  const createSanta = (flip = false) => {
    const wrap = document.createElement('div');
    wrap.className = 'santa-blend-wrap';
    Object.assign(wrap.style, {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: parentBg,
      margin: '0 8px',
      flexShrink: '0',
      borderRadius: '6px',
      overflow: 'hidden'
    });

    const img = document.createElement('img');
    img.src = santaUrl;
    img.alt = 'Santa';
    img.className = 'santa-outside-icon';
    Object.assign(img.style, {
      height: '52px',
      width: 'auto',
      display: 'block',
      objectFit: 'contain',
      mixBlendMode: 'multiply',
      filter: 'contrast(1.06) brightness(1.03)',
      transform: flip ? 'scaleX(-1)' : 'none'
    });

    wrap.appendChild(img);
    return wrap;
  };

  // 5. Insert on the left and right of the "Today Sourced" pill
  headerRow.insertBefore(createSanta(false), todayContainer);
  todayContainer.insertAdjacentElement('afterend', createSanta(true));
})();
