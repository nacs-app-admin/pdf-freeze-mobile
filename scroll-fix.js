(() => {
  const get = id => document.getElementById(id);
  let lastWidth = 0;
  let lastHeight = 0;

  function ensureExtent() {
    const scroller = get('scroll');
    const pageWrap = get('pageWrap');
    if (!scroller || !pageWrap) return null;

    scroller.style.overflowAnchor = 'none';
    pageWrap.style.position = 'absolute';
    pageWrap.style.left = '0';
    pageWrap.style.top = '0';

    let extent = get('scrollExtent');
    if (!extent) {
      extent = document.createElement('div');
      extent.id = 'scrollExtent';
      scroller.insertBefore(extent, pageWrap);
    }

    // This element participates in normal layout. It is not absolute and not
    // visibility:hidden, because iOS/Edge may otherwise remove it from the
    // effective scroll range and snap the scroll position back.
    Object.assign(extent.style, {
      display: 'block',
      position: 'relative',
      left: '0',
      top: '0',
      minWidth: '1px',
      minHeight: '1px',
      pointerEvents: 'none',
      opacity: '0.001',
      overflowAnchor: 'none'
    });
    return extent;
  }

  function visibleSize(el) {
    if (!el) return { w: 0, h: 0 };
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return { w: 0, h: 0 };
    const rect = el.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  function update() {
    const scroller = get('scroll');
    const pageWrap = get('pageWrap');
    const extent = ensureExtent();
    if (!scroller || !pageWrap || !extent) return;

    const canvas = get('pdf');
    const canvasRect = canvas ? canvas.getBoundingClientRect() : pageWrap.getBoundingClientRect();
    const pageStyle = getComputedStyle(pageWrap);
    const ml = parseFloat(pageStyle.marginLeft) || 0;
    const mr = parseFloat(pageStyle.marginRight) || 0;
    const mt = parseFloat(pageStyle.marginTop) || 0;
    const mb = parseFloat(pageStyle.marginBottom) || 0;

    // Preserve the original page margin while pageWrap is absolutely positioned.
    pageWrap.style.left = ml + 'px';
    pageWrap.style.top = mt + 'px';
    pageWrap.style.margin = '0';

    const topFixed = visibleSize(get('top'));
    const leftFixed = visibleSize(get('left'));

    // The full remaining viewport is required after the last row/column.
    const trailingX = Math.max(0, scroller.clientWidth - leftFixed.w);
    const trailingY = Math.max(0, scroller.clientHeight - topFixed.h);
    const width = Math.ceil(ml + canvasRect.width + trailingX + mr);
    const height = Math.ceil(mt + canvasRect.height + trailingY + mb);

    if (width !== lastWidth) {
      extent.style.width = width + 'px';
      lastWidth = width;
    }
    if (height !== lastHeight) {
      extent.style.height = height + 'px';
      lastHeight = height;
    }
  }

  function start() {
    ensureExtent();
    update();

    const targets = ['scroll', 'top', 'left', 'corner', 'body', 'pageWrap', 'pdf']
      .map(get).filter(Boolean);
    const mutations = new MutationObserver(() => requestAnimationFrame(update));
    targets.forEach(el => mutations.observe(el, {
      attributes: true,
      attributeFilter: ['style', 'class', 'width', 'height']
    }));

    if ('ResizeObserver' in window) {
      const sizes = new ResizeObserver(() => requestAnimationFrame(update));
      targets.forEach(el => sizes.observe(el));
    }

    addEventListener('resize', update);
    addEventListener('orientationchange', () => setTimeout(update, 250));
    setInterval(update, 1200);
  }

  document.readyState === 'loading'
    ? addEventListener('DOMContentLoaded', start)
    : start();
})();
