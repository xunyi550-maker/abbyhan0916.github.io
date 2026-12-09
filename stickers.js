(() => {
  const artwork = document.querySelector('svg.artwork');
  const svgNS = 'http://www.w3.org/2000/svg';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function svgElement(name, attributes) {
    const node = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  const stickers = [...artwork.querySelectorAll('[data-peel-sticker]')].map((wrapper, index) => {
    const art = wrapper.firstElementChild;
    const {x, y, width, height} = wrapper.getBBox();
    const id = `paper-sticker-${index}`;
    art.id = id;
    const clip = svgElement('clipPath', {id: `${id}-clip`});
    const edge = svgElement('polygon', {});
    clip.append(edge);
    const silhouette = svgElement('mask', {
      id: `${id}-mask`, 'mask-type': 'alpha', x: '-10%', y: '-10%', width: '120%', height: '120%',
    });
    silhouette.append(svgElement('use', {href: `#${id}`}));
    const gradient = svgElement('linearGradient', {id: `${id}-paper`, x1: '0%', y1: '100%', x2: '48%', y2: '0%'});
    for (const [offset, color] of [['0%', '#a7a5a4'], ['32%', '#f6f4ef'], ['75%', '#fffdfa']]) {
      gradient.append(svgElement('stop', {offset, 'stop-color': color}));
    }
    const front = svgElement('g', {'clip-path': `url(#${id}-clip)`});
    const backing = svgElement('path', {fill: `url(#${id}-paper)`, mask: `url(#${id}-mask)`});
    const definitions = svgElement('defs', {});
    definitions.append(clip, silhouette, gradient);
    wrapper.prepend(definitions, front);
    front.append(art);
    const hoverArea = svgElement('rect', {x, y, width, height, fill: 'transparent', class: 'sticker-hover-area'});
    wrapper.append(backing, hoverArea);
    return {front, edge, backing, x, y, width, height};
  });

  function draw() {
    const frame = artwork.getBoundingClientRect();
    const scale = frame.width / artwork.viewBox.baseVal.width;
    if (!scale) return;

    for (const {front, edge, backing, x, y, width, height} of stickers) {
      const top = frame.top + y * scale;
      const stickerHeight = height * scale;
      const restingTop = top + window.scrollY;
      // A sticker already in the opening view starts flat, including the portrait.
      const start = Math.min(innerHeight * 0.27, restingTop - Math.min(36, restingTop));
      const finish = -stickerHeight * 0.82;
      const progress = reduceMotion.matches ? 0 : Math.min(1, Math.max(0, (start - top) / (start - finish)));
      backing.style.display = progress ? '' : 'none';
      front.style.clipPath = progress ? '' : 'none';
      if (!progress) continue;

      // Move the diagonal fold from bottom-left toward the opposite corner.
      const left = y + height * (1 - 1.65 * progress);
      const right = left + height * 0.65;
      const curl = height * Math.sin(Math.PI * progress) * 0.45;
      // Extend the same diagonal as the backing, with a small overlap for antialiasing.
      const padding = 24;
      const slope = (right - left) / width;
      const overlap = Math.min(1.5, curl);
      const clipLeft = left - padding * slope - overlap;
      const clipRight = right + padding * slope - overlap;
      edge.setAttribute('points', `${x - padding},${Math.min(y, clipLeft) - padding}
        ${x + width + padding},${Math.min(y, clipLeft) - padding}
        ${x + width + padding},${clipRight} ${x - padding},${clipLeft}`);
      backing.setAttribute('d', `M ${x} ${left} L ${x + width} ${right}
        Q ${x + width * 0.6} ${(left + right) / 2 - curl * 2} ${x} ${left} Z`);
    }
  }

  let pending = false;
  function requestDraw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      draw();
    });
  }

  addEventListener('scroll', requestDraw, {passive: true});
  addEventListener('resize', requestDraw);
  reduceMotion.addEventListener('change', requestDraw);
  draw();

  for (const word of document.querySelectorAll('[data-highlight]')) {
    const stripes = artwork.querySelectorAll(`[data-highlight-stripe="${word.dataset.highlight}"]`);
    word.addEventListener('pointerenter', () => {
      stripes.forEach(stripe => stripe.classList.add('revealed'));
    });
    word.addEventListener('pointerleave', () => {
      stripes.forEach(stripe => stripe.classList.remove('revealed'));
    });
  }
})();
