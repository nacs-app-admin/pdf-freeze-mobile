(() => {
  const get = id => document.getElementById(id);

  function ensureExtent() {
    const scroller = get('scroll');
    const pageWrap = get('pageWrap');
    if (!scroller || !pageWrap) return null;
    let extent = get('scrollExtent');
    if (!extent) {
      extent = document.createElement('div');
      extent.id = 'scrollExtent';
      scroller.insertBefore(extent, pageWrap);
    }
    Object.assign(extent.style, {
      position: 'absolute', left: '0', top: '0', width: '1px', height: '1px',
      pointerEvents: 'none', opacity: '0'
    });
    return extent;
  }

  function visibleSize(el) {
    if (!el) return { w: 0, h: 0 };
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return { w: 0, h: 0 };
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }

  function update() {
    const scroller = get('scroll');
    const pageWrap = get('pageWrap');
    const extent = ensureExtent();
    if (!scroller || !pageWrap || !extent) return;

    const page = pageWrap.getBoundingClientRect();
    const topFixed = visibleSize(get('top'));
    const leftFixed = visibleSize(get('left'));
    const cs = getComputedStyle(pageWrap);
    const marginLeft = parseFloat(cs.marginLeft) || 0;
    const marginRight = parseFloat(cs.marginRight) || 0;
    const marginTop = parseFloat(cs.marginTop) || 0;
    const marginBottom = parseFloat(cs.marginBottom) || 0;

    // To bring the last content to the frozen boundary, the trailing space must
    // equal the visible viewport minus the frozen area, not the frozen area's size.
    const trailingX = Math.max(0, scroller.clientWidth - leftFixed.w);
    const trailingY = Math.max(0, scroller.clientHeight - topFixed.h);

    extent.style.width = Math.ceil(marginLeft + page.width + trailingX + marginRight) + 'px';
    extent.style.height = Math.ceil(marginTop + page.height + trailingY + marginBottom) + 'px';
  }

  function start() {
    ensureExtent();
    update();
    const targets = ['scroll', 'top', 'left', 'corner', 'body', 'pageWrap']
      .map(get).filter(Boolean);
    const mo = new MutationObserver(update);
    targets.forEach(el => mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] }));
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(update);
      targets.forEach(el => ro.observe(el));
    }
    addEventListener('resize', update);
    addEventListener('orientationchange', () => setTimeout(update, 250));
    setInterval(update, 800);
  }

  document.readyState === 'loading'
    ? addEventListener('DOMContentLoaded', start)
    : start();
})();
