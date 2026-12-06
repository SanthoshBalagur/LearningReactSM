const setStyle = (style, element) => {
  const prevStyle = {};
  if (!style) return prevStyle;
  const styleDeclaration = element.style;
  Object.keys(style).forEach((key) => {
    prevStyle[key] = styleDeclaration[key];
    const nextValue = style[key];
    styleDeclaration[key] = nextValue == null ? "" : String(nextValue);
  });
  return prevStyle;
};
const OVERLAY_SCROLL_LOCK_CLASS = "sc-nitro-scrolling-effect";
const overlayScrollLockClassReg = new RegExp(String.raw`\b${OVERLAY_SCROLL_LOCK_CLASS}\b`);
const overlayStack = [];
const elementScrollLocks = /* @__PURE__ */ new WeakMap();
const NON_SAFARI_UA_TOKENS = [
  "crios",
  "chrome",
  "chromium",
  "fxios",
  "firefox",
  "edgios",
  "edg",
  "opios",
  "opera"
];
const isSafariBrowser = () => {
  if (typeof navigator === "undefined") return false;
  const vendor = (navigator.vendor || "").toLowerCase();
  const ua = (navigator.userAgent || "").toLowerCase();
  const isAppleVendor = vendor.includes("apple");
  const hasSafariTokens = ua.includes("version/") && ua.includes("safari");
  const isExcludedBrowser = NON_SAFARI_UA_TOKENS.some((token) => ua.includes(token));
  return isAppleVendor && hasSafariTokens && !isExcludedBrowser;
};
const isIframeRuntime = () => {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};
const shouldSkipGlobalGuardsInSafariIframe = () => isSafariBrowser() && isIframeRuntime();
const pruneOverlayStack = (exclude) => {
  for (let i = overlayStack.length - 1; i >= 0; i--) {
    const current = overlayStack[i];
    if (!current?.isConnected || current === exclude) {
      overlayStack.splice(i, 1);
    }
  }
};
const getTopOverlay = () => {
  pruneOverlayStack();
  if (overlayStack.length === 0) return null;
  const top = overlayStack[overlayStack.length - 1];
  if (top?.isConnected) return top;
  return null;
};
const lockOverlayScroll = (element) => {
  const state = elementScrollLocks.get(element);
  if (state) {
    state.count++;
    return;
  }
  const prevStyle = { overflow: element.style.overflow };
  if (!overlayScrollLockClassReg.test(element.className)) {
    element.className = `${element.className} ${OVERLAY_SCROLL_LOCK_CLASS}`.trim();
  }
  elementScrollLocks.set(element, { count: 1, prevStyle });
};
const unlockOverlayScroll = (element) => {
  const state = elementScrollLocks.get(element);
  if (!state) return;
  if (state.count > 1) {
    state.count--;
    return;
  }
  setStyle(state.prevStyle, element);
  elementScrollLocks.delete(element);
  element.classList.remove(OVERLAY_SCROLL_LOCK_CLASS);
};
const pushOverlay = (overlayElement) => {
  pruneOverlayStack(overlayElement);
  overlayStack.push(overlayElement);
};
const popOverlay = (overlayElement) => {
  pruneOverlayStack();
  const idx = overlayStack.lastIndexOf(overlayElement);
  if (idx === -1) return;
  overlayStack.splice(idx, 1);
};
const isScrollable = (element) => {
  const style = getComputedStyle(element);
  const overflowY = style.overflowY;
  const canScroll = overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
  return canScroll && element.scrollHeight > element.clientHeight;
};
const isHorizontallyScrollable = (element) => {
  const style = getComputedStyle(element);
  const overflowX = style.overflowX;
  const canScroll = overflowX === "auto" || overflowX === "scroll" || overflowX === "overlay";
  return canScroll && element.scrollWidth > element.clientWidth;
};
const findScrollableAncestor = (target, root) => {
  let el = target;
  while (el && el !== root) {
    if (isScrollable(el)) return el;
    el = el.parentElement;
  }
  return isScrollable(root) ? root : null;
};
const findHorizontallyScrollableAncestor = (target, root) => {
  let el = target;
  while (el && el !== root) {
    if (isHorizontallyScrollable(el)) return el;
    if (isScrollable(el)) return null;
    el = el.parentElement;
  }
  return null;
};
const shouldPreventScroll = (deltaY, scrollable) => {
  if (!scrollable) return true;
  const { scrollTop, scrollHeight, clientHeight } = scrollable;
  if (scrollHeight <= clientHeight) return true;
  if (deltaY > 0 && scrollTop + clientHeight >= scrollHeight) return true;
  if (deltaY < 0 && scrollTop <= 0) return true;
  return false;
};
const applyScrollDelta = (deltaY, scrollable) => {
  if (!scrollable || deltaY === 0) return false;
  const maxScrollTop = Math.max(0, scrollable.scrollHeight - scrollable.clientHeight);
  if (maxScrollTop === 0) return false;
  const nextScrollTop = Math.min(maxScrollTop, Math.max(0, scrollable.scrollTop + deltaY));
  if (nextScrollTop === scrollable.scrollTop) return false;
  scrollable.scrollTop = nextScrollTop;
  return true;
};
const getPageScrollable = () => {
  const scrollingElement = document.scrollingElement;
  if (scrollingElement instanceof HTMLElement) return scrollingElement;
  if (document.documentElement) return document.documentElement;
  if (document.body) return document.body;
  return null;
};
const getBackgroundScrollable = (topOverlay) => {
  let parent = topOverlay.parentElement;
  while (parent) {
    if (isScrollable(parent)) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return getPageScrollable();
};
const shouldPassThroughHorizontalScroll = (deltaX, deltaY, targetEl, topOverlay) => {
  if (Math.abs(deltaX) <= Math.abs(deltaY)) return false;
  return Boolean(findHorizontallyScrollableAncestor(targetEl, topOverlay));
};
let scrollChainGuardsAttached = false;
let scrollChainGuardsCount = 0;
let lastTouchX = 0;
let lastTouchY = 0;
let onTouchStartHandler = null;
let onTouchMoveHandler = null;
let onWheelHandler = null;
const attachScrollChainGuards = () => {
  if (scrollChainGuardsAttached) {
    scrollChainGuardsCount++;
    return;
  }
  if (shouldSkipGlobalGuardsInSafariIframe()) {
    scrollChainGuardsAttached = true;
    scrollChainGuardsCount = 1;
    return;
  }
  onTouchStartHandler = (event) => {
    if (event.touches.length > 0) {
      lastTouchX = event.touches[0].clientX;
      lastTouchY = event.touches[0].clientY;
    }
  };
  onTouchMoveHandler = (event) => {
    const topOverlay = getTopOverlay();
    if (!topOverlay) return;
    let node = event.target;
    if (!node) {
      event.preventDefault();
      return;
    }
    while (node && node.nodeType !== Node.ELEMENT_NODE) node = node.parentNode;
    const targetEl = node;
    if (!targetEl || !topOverlay.contains(targetEl)) {
      return;
    }
    if (event.touches.length === 0) return;
    const currentX = event.touches[0].clientX;
    const currentY = event.touches[0].clientY;
    const deltaX = lastTouchX - currentX;
    const deltaY = lastTouchY - currentY;
    lastTouchX = currentX;
    lastTouchY = currentY;
    if (shouldPassThroughHorizontalScroll(deltaX, deltaY, targetEl, topOverlay)) return;
    const scrollable = findScrollableAncestor(targetEl, topOverlay);
    if (shouldPreventScroll(deltaY, scrollable) && event.cancelable) {
      event.preventDefault();
      return;
    }
    if (applyScrollDelta(deltaY, scrollable) && event.cancelable) {
      event.preventDefault();
    }
  };
  onWheelHandler = (event) => {
    const topOverlay = getTopOverlay();
    if (!topOverlay) return;
    let node = event.target;
    if (!node) {
      event.preventDefault();
      return;
    }
    while (node && node.nodeType !== Node.ELEMENT_NODE) node = node.parentNode;
    const targetEl = node;
    if (!targetEl || !topOverlay.contains(targetEl)) {
      return;
    }
    if (targetEl === topOverlay) {
      if (applyScrollDelta(event.deltaY, getBackgroundScrollable(topOverlay)) && event.cancelable) {
        event.preventDefault();
      }
      return;
    }
    if (shouldPassThroughHorizontalScroll(event.deltaX, event.deltaY, targetEl, topOverlay)) return;
    const scrollable = findScrollableAncestor(targetEl, topOverlay);
    if (shouldPreventScroll(event.deltaY, scrollable)) {
      applyScrollDelta(event.deltaY, getBackgroundScrollable(topOverlay));
      if (event.cancelable) {
        event.preventDefault();
      }
      return;
    }
    if (applyScrollDelta(event.deltaY, scrollable) && event.cancelable) {
      event.preventDefault();
    }
  };
  if (onTouchStartHandler)
    document.addEventListener("touchstart", onTouchStartHandler, { passive: true, capture: true });
  if (onTouchMoveHandler)
    document.addEventListener("touchmove", onTouchMoveHandler, { passive: false, capture: true });
  if (onWheelHandler)
    document.addEventListener("wheel", onWheelHandler, { passive: false, capture: true });
  scrollChainGuardsAttached = true;
  scrollChainGuardsCount = 1;
};
const detachScrollChainGuards = () => {
  if (!scrollChainGuardsAttached) return;
  if (scrollChainGuardsCount > 1) {
    scrollChainGuardsCount--;
    return;
  }
  if (onTouchStartHandler)
    document.removeEventListener("touchstart", onTouchStartHandler, { capture: true });
  if (onTouchMoveHandler)
    document.removeEventListener("touchmove", onTouchMoveHandler, { capture: true });
  if (onWheelHandler) document.removeEventListener("wheel", onWheelHandler, { capture: true });
  onTouchStartHandler = null;
  onTouchMoveHandler = null;
  onWheelHandler = null;
  scrollChainGuardsAttached = false;
  scrollChainGuardsCount = 0;
};

export { attachScrollChainGuards, detachScrollChainGuards, lockOverlayScroll, popOverlay, pushOverlay, unlockOverlayScroll };
