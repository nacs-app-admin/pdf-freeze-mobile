/* PDF fixed viewer v2.5: optional drag-to-pan. Integration helper, not a complete app. */
(() => {
  'use strict';
  let enabled = true;
  let drag = null;
  const blocked = 'button,input,select,textarea,a,[contenteditable="true"],[role="button"]';
  const style = document.createElement('style');
  style.textContent = `.v25-hand-pan{cursor:grab!important;overscroll-behavior:contain}.v25-hand-pan.v25-dragging{cursor:grabbing!important;user-select:none!important}`;
  document.head.append(style);
  function scrollParent(el) {
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      if (!(node instanceof HTMLElement)) continue;
      const cs = getComputedStyle(node);
      if (!/(auto|scroll)/.test(cs.overflowX + ' ' + cs.overflowY)) continue;
      if (node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2) return node;
    }
    return null;
  }
  function isSelectionMode() {
    // Host app can set this attribute while rectangular or multi-number selection is active.
    return document.documentElement.dataset.pdfSelectionMode === 'on';
  }
  document.addEventListener('pointerdown', e => {
    if (!enabled || isSelectionMode() || e.pointerType !== 'mouse' || e.button !== 0) return;
    if (!(e.target instanceof Element) || e.target.closest(blocked) || e.target.closest('#capture')) return;
    const scroller = scrollParent(e.target);
    if (!scroller || scroller.closest('[data-v25-pan-disabled]')) return;
    drag = {id:e.pointerId, scroller, x:e.clientX, y:e.clientY, left:scroller.scrollLeft, top:scroller.scrollTop, moved:false};
  }, true);
  document.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || !(e.buttons & 1)) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<5) return;
    drag.moved=true;
    drag.scroller.classList.add('v25-hand-pan','v25-dragging');
    drag.scroller.scrollLeft=drag.left-dx;
    drag.scroller.scrollTop=drag.top-dy;
    e.preventDefault();
  }, {capture:true, passive:false});
  function end() {
    if (!drag) return;
    drag.scroller.classList.remove('v25-dragging');
    drag=null;
  }
  document.addEventListener('pointerup',end,true);
  document.addEventListener('pointercancel',end,true);
  window.addEventListener('blur',end);
  // Integration API: call window.pdfHandPanV25.setEnabled(false) while selecting numbers.
  window.pdfHandPanV25 = {setEnabled(value){enabled=Boolean(value);if(!enabled)end();updateToggle();}, getEnabled(){return enabled;}};
  // Optional event for a host app to toggle without coupling to globals.
  function updateToggle(){
    const btn=document.getElementById('handPanToggle');
    if(!btn)return;
    btn.textContent='手のひら移動：'+(enabled?'オン':'オフ');
    btn.setAttribute('aria-pressed',String(enabled));
  }
  document.getElementById('handPanToggle')?.addEventListener('click',()=>{
    window.pdfHandPanV25.setEnabled(!enabled);
    updateToggle();
  });
  document.addEventListener('pdf-hand-pan-toggle', e => window.pdfHandPanV25.setEnabled(e.detail?.enabled));
})();
