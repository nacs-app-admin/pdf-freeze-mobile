(() => {
  const $ = id => document.getElementById(id);
  let extent, lastW = -1, lastH = -1;

  function size(el) {
    if (!el) return {w:0,h:0};
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return {w:0,h:0};
    const r = el.getBoundingClientRect();
    return {w:r.width,h:r.height};
  }

  function setup() {
    const scroller = $('scroll'), page = $('pageWrap');
    if (!scroller || !page) return false;
    scroller.style.overflowAnchor = 'none';
    if (!extent) {
      extent = document.createElement('div');
      extent.id = 'scrollExtentV24';
      scroller.insertBefore(extent, page);
    }
    Object.assign(extent.style, {
      display:'block', position:'relative', opacity:'0.001', pointerEvents:'none',
      overflowAnchor:'none', minWidth:'1px', minHeight:'1px'
    });
    page.style.position = 'absolute';
    page.style.overflowAnchor = 'none';
    return true;
  }

  function update() {
    if (!setup()) return;
    const scroller = $('scroll'), page = $('pageWrap'), pdf = $('pdf');
    const pageRect = (pdf || page).getBoundingClientRect();
    const top = size($('top')), left = size($('left'));
    const cs = getComputedStyle(page);
    const ml = parseFloat(cs.marginLeft)||16, mt = parseFloat(cs.marginTop)||16;
    page.style.margin = '0'; page.style.left = ml+'px'; page.style.top = mt+'px';
    const w = Math.ceil(ml + pageRect.width + Math.max(0,scroller.clientWidth-left.w) + 16);
    const h = Math.ceil(mt + pageRect.height + Math.max(0,scroller.clientHeight-top.h) + 16);
    if (w !== lastW) { extent.style.width=w+'px'; lastW=w; }
    if (h !== lastH) { extent.style.height=h+'px'; lastH=h; }
  }

  function init() {
    update();
    const ids=['scroll','pageWrap','pdf','top','left','corner','body'];
    const els=ids.map($).filter(Boolean);
    const mo=new MutationObserver(()=>requestAnimationFrame(update));
    els.forEach(e=>mo.observe(e,{attributes:true,attributeFilter:['style','class','width','height']}));
    if ('ResizeObserver' in window) {
      const ro=new ResizeObserver(()=>requestAnimationFrame(update)); els.forEach(e=>ro.observe(e));
    }
    addEventListener('resize',update);
    setInterval(update,1000);
    console.info('PDF Freeze scroll fix v2.4 loaded');
  }
  document.readyState==='loading'?addEventListener('DOMContentLoaded',init):init();
})();
