/* UX layer for www.outersuite.com and www.outerdoc.ai (2026-12-19, asked by Den after go-live). Loads on every page.
   1. Cards whose only link is the heading (blog cards, OuterDoc guide and example cards, product connection cards, platform
      hubs and networks, solution apps) open from anywhere on the card. The heading link stays the one real link: its ::after (or ::before
      when ::after is taken) is stretched over the card, so middle-click, Ctrl-click and the link's hover keep working; any
      other link or button inside the card is lifted above it.
   2. FAQ answers (.hx-faq) open and close smoothly, one at a time in each FAQ block (the same module as Solameer's chrome.js).
      With reduced motion they open and close at once, still one at a time. Search on /faq (faq.js) and find-in-page may
      open several; the script follows them without animating. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;

  var style = doc.createElement('style');
  style.setAttribute('data-ux', '');
  style.textContent =
    '.ux-card{position:relative}' +
    '.ux-card .ux-cl-a::after,.ux-card .ux-cl-b::before{content:"";position:absolute;inset:0;z-index:1}' +
    '.ux-lift{position:relative;z-index:2}.ux-lift-z{z-index:2}' +
    // while an answer closes it is still [open]: turn the chevron back at once, as the prototype does when it shuts
    '.ux-acc .hx-faq details[open]:not(.is-open) > summary::after{transform:rotate(45deg) translate(-3px,-3px)}';
  doc.head.appendChild(style);

  /* 1. cards */
  var CARD = /^(os-)?(bl-card|blog-card|pp-conn-card|pc-card|hx-card|p3-hub|p3-net|p3-app|odx-doc)(-\d+)?$/;
  function isCard(el) {
    if (!el.classList) return false;
    for (var i = 0; i < el.classList.length; i++) if (CARD.test(el.classList[i])) return true;
    return false;
  }
  function pseudoFree(a, which) {
    var c = getComputedStyle(a, which).content;
    return !c || c === 'none' || c === 'normal';
  }
  // fallback when the link cannot be stretched: a click on the card's free space follows the link
  function clickable(card, a) {
    card.style.cursor = 'pointer';
    function go(e) {
      if (e.target.closest('a, button, input, select, textarea, summary, label') || String(window.getSelection())) return;
      if (e.type === 'auxclick' && e.button !== 1) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.type === 'auxclick') window.open(a.href, '_blank', 'noopener'); else a.click();
    }
    card.addEventListener('click', go);
    card.addEventListener('auxclick', go);
  }
  function cards() {
    var list = [].slice.call(doc.querySelectorAll('main *, .odx-docs > *')).filter(isCard);
    // OuterDoc example grids: the items are CMS items or plain list items, named by the grid rather than by themselves
    [].forEach.call(doc.querySelectorAll('.odx-docs > li, .odx-docs .w-dyn-item, .odx-docs > [data-static-card]'), function (el) {
      if (list.indexOf(el) < 0) list.push(el);
    });
    list.forEach(function (card) {
      if (card.classList.contains('ux-card') || card.closest('a') || card.closest('header, nav, footer')) return;
      // a card inside another card: only the outer one is used
      for (var p = card.parentElement; p && p !== doc.body; p = p.parentElement) if (p.classList.contains('ux-card')) return;
      var links = card.querySelectorAll(':is(h2,h3,h4,h5,h6) a[href]');
      if (links.length !== 1) return;
      var a = links[0];
      // the prototype already stretches some heading links over their card (a.whole on the product connection cards)
      if (getComputedStyle(a, '::after').position === 'absolute' || getComputedStyle(a, '::before').position === 'absolute') return;
      var cls = pseudoFree(a, '::after') ? 'ux-cl-a' : pseudoFree(a, '::before') ? 'ux-cl-b' : '';
      // the stretched pseudo-element is placed against the nearest positioned (or transformed) box: it has to be the card
      for (var el = a; cls && el !== card; el = el.parentElement) {
        var cs = getComputedStyle(el);
        if (cs.position !== 'static' || cs.transform !== 'none' || cs.filter !== 'none') cls = '';
      }
      card.classList.add('ux-card');
      if (!cls) { clickable(card, a); return; }
      a.classList.add(cls);
      [].forEach.call(card.querySelectorAll('a[href], button, input, select, textarea, summary, label, [tabindex]'), function (el) {
        if (el === a) return;
        el.classList.add(getComputedStyle(el).position === 'static' ? 'ux-lift' : 'ux-lift-z');
      });
    });
  }

  /* 2. FAQ accordions */
  function faq() {
    var items = [].slice.call(doc.querySelectorAll('.hx-faq details'));
    if (!items.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    root.classList.add('ux-acc');
    function body(dt) { var s = dt.querySelector(':scope > summary'); return s && s.nextElementSibling; }
    function animate(dt, opening) {
      var ans = body(dt);
      dt._want = opening;
      dt.classList.toggle('is-open', opening);
      var now = dt.open && ans ? ans.getBoundingClientRect().height : 0;
      if (dt._anim) { dt._anim.cancel(); dt._anim = null; }
      if (reduce.matches || !ans || !ans.animate) { dt.open = opening; return; }
      dt.open = true;
      var cs = getComputedStyle(ans), full = ans.offsetHeight;
      var box = { paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom };
      var zero = { paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
      // the answer's margin moves with it (the prototype's answers have a 22px bottom margin), so nothing jumps at either end
      var a = Object.assign({ height: now + 'px', opacity: full ? now / full : 0 }, now ? box : zero);
      var b = Object.assign(opening ? { height: full + 'px', opacity: 1 } : { height: '0px', opacity: 0 }, opening ? box : zero);
      ans.style.overflow = 'hidden';
      dt._anim = ans.animate([a, b], { duration: opening ? 560 : 400, easing: 'cubic-bezier(.65, 0, .35, 1)' });
      dt._anim.onfinish = function () { dt._anim = null; ans.style.overflow = ''; if (!opening) dt.open = false; };
    }
    items.forEach(function (dt) {
      var s = dt.querySelector(':scope > summary');
      if (!s || dt._ux) return;
      dt._ux = true;
      dt._want = dt.open;
      dt.classList.toggle('is-open', dt.open);
      // the group is the FAQ block (on the OuterDoc templates each answer sits in its own rich-text wrapper)
      dt._group = dt.getAttribute('name') || dt.closest('.hx-faq');
      dt.removeAttribute('name');
      s.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        e.preventDefault();
        var opening = !dt._want;
        if (opening) items.forEach(function (o) { if (o !== dt && o._group === dt._group && o._want) animate(o, false); });
        animate(dt, opening);
      });
      // opened or closed by something else (FAQ search, find in page, a link to an answer): follow it
      dt.addEventListener('toggle', function () { if (!dt._anim) { dt._want = dt.open; dt.classList.toggle('is-open', dt.open); } });
    });
  }

  function init() { cards(); faq(); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
