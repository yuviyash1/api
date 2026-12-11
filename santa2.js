(() => {
  if (!window.location.pathname.endsWith('search.php')) {
    console.warn('Not on search.php — skipping.');
    return;
  }

  const santaUrl = 'https://img.magnific.com/free-vector/cheerful-cartoon-santa-claus-greeting-christmas-celebration_1308-153957.jpg';

  // 1. Clean up any previously added Santas
  document.querySelectorAll('.santa-outside-icon, .santa-badge-icon').forEach(el => el.remove());

  // 2. Find the inner element with "Today Sourced:" and climb up to its outer card/box container
  const textEl = Array.from(document.querySelectorAll('div, span, p'))
    .reverse()
    .find(el => el.textContent.includes('Today Sourced:') && el.children.length <= 3);

  if (!textEl) {
    console.error('Could not find the "Today Sourced:" element.');
    return;
  }

  // Walk up until we reach the direct child of the header row (next to Search Candidates & Export CSV)
  let todayContainer = textEl;
  while (
    todayContainer.parentElement &&
    !todayContainer.parentElement.textContent.includes('Export CSV')
  ) {
    todayContainer = todayContainer.parentElement;
  }

  const headerRow = todayContainer.parentElement;
  headerRow.style.display = 'flex';
  headerRow.style.alignItems = 'center';

  const createSanta = (flip = false) => {
    const img = document.createElement('img');
    img.src = santaUrl;
    img.alt = 'Santa';
    img.className = 'santa-outside-icon';
    Object.assign(img.style, {
      height: '52px',
      width: 'auto',
      objectFit: 'contain',
      mixBlendMode: 'multiply',
      margin: '0 8px',
      flexShrink: '0',
      transform: flip ? 'scaleX(-1)' : 'none'
    });
    return img;
  };

  // 3. Insert outside the container: left (between Search Candidates & box) and right (between box & Export CSV)
  headerRow.insertBefore(createSanta(false), todayContainer);
  todayContainer.insertAdjacentElement('afterend', createSanta(true));
})();
