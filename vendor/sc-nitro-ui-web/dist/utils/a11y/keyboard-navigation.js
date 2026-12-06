const focusUtils = {
  /**
   * Focus element by ID
   */
  focusById(id) {
    const element = document.querySelector(`#${CSS.escape(id)}`);
    if (element && element instanceof HTMLElement) {
      element.focus();
      return true;
    }
    return false;
  },
  /**
   * Focus element with optional scroll behavior
   */
  focusElement(element, options) {
    if (element) {
      element.focus(options);
      return true;
    }
    return false;
  },
  /**
   * Get currently focused element
   */
  getFocusedElement() {
    return document.activeElement;
  },
  /**
   * Check if element is focusable
   */
  isFocusable(element) {
    if (element.hasAttribute("disabled")) return false;
    if (element.getAttribute("aria-disabled") === "true") return false;
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    return true;
  }
};
function getDefaultEnabledKeys(direction) {
  const baseKeys = ["Enter", " ", "Home", "End", "Backspace", "Delete"];
  switch (direction) {
    case "horizontal":
      return [...baseKeys, "ArrowLeft", "ArrowRight"];
    case "vertical":
      return [...baseKeys, "ArrowUp", "ArrowDown"];
    case "both":
      return [...baseKeys, "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    default:
      return baseKeys;
  }
}
function wrapIndex(index, length, wrap) {
  if (index >= length) {
    return wrap ? 0 : -1;
  }
  if (index < 0) {
    return wrap ? length - 1 : -1;
  }
  return index;
}
function isItemNavigable(item) {
  return item && !item.disabled && !item.hidden;
}
function findNavigableItem(items, currentIndex, direction, wrap = false) {
  const length = items.length;
  let index = currentIndex;
  let attempts = 0;
  do {
    index += direction;
    attempts++;
    const wrappedIndex = wrapIndex(index, length, wrap);
    if (wrappedIndex === -1) {
      return -1;
    }
    index = wrappedIndex;
    if (attempts >= length) break;
    const item = items[index];
    if (isItemNavigable(item)) {
      return index;
    }
  } while (index !== currentIndex);
  return -1;
}
function handleHorizontalNavigation(items, currentIndex, key, wrap, onFocusChange) {
  const direction = key === "ArrowRight" ? 1 : -1;
  const nextIndex = findNavigableItem(items, currentIndex, direction, wrap);
  if (nextIndex !== -1) {
    const item = items[nextIndex];
    if (onFocusChange) {
      onFocusChange(item, nextIndex);
    } else if (item.id) {
      focusUtils.focusById(item.id);
    } else if (item.element) {
      focusUtils.focusElement(item.element);
    }
  }
}
function handleVerticalNavigation(items, currentIndex, key, wrap, onFocusChange) {
  const direction = key === "ArrowDown" ? 1 : -1;
  const nextIndex = findNavigableItem(items, currentIndex, direction, wrap);
  if (nextIndex !== -1) {
    const item = items[nextIndex];
    if (onFocusChange) {
      onFocusChange(item, nextIndex);
    } else if (item.id) {
      focusUtils.focusById(item.id);
    } else if (item.element) {
      focusUtils.focusElement(item.element);
    }
  }
}
function handleBoundaryNavigation(items, key, onFocusChange) {
  let targetIndex = -1;
  if (key === "Home") {
    targetIndex = items.findIndex((item) => !item.disabled && !item.hidden);
  } else {
    const lastIndex = [...items].reverse().findIndex((item) => !item.disabled && !item.hidden);
    if (lastIndex !== -1) {
      targetIndex = items.length - 1 - lastIndex;
    }
  }
  if (targetIndex !== -1) {
    const item = items[targetIndex];
    if (onFocusChange) {
      onFocusChange(item, targetIndex);
    } else if (item.id) {
      focusUtils.focusById(item.id);
    } else if (item.element) {
      focusUtils.focusElement(item.element);
    }
  }
}
function handleNavigationKey(key, items, currentIndex, direction, wrap, onActivate, onFocusChange) {
  const currentItem = items[currentIndex];
  switch (key) {
    case "Enter":
    case " ":
      onActivate?.(currentItem, currentIndex);
      break;
    case "ArrowRight":
    case "ArrowLeft":
      if (direction === "horizontal" || direction === "both") {
        handleHorizontalNavigation(items, currentIndex, key, wrap, onFocusChange);
      }
      break;
    case "ArrowDown":
    case "ArrowUp":
      if (direction === "vertical" || direction === "both") {
        handleVerticalNavigation(items, currentIndex, key, wrap, onFocusChange);
      }
      break;
    case "Home":
    case "End":
      handleBoundaryNavigation(items, key, onFocusChange);
      break;
    case "Backspace":
    case "Delete":
      onActivate?.(currentItem, currentIndex);
      break;
  }
}
function handleItemFocusChange(item, index, onFocusChange) {
  if (onFocusChange) {
    onFocusChange(item, index);
  } else if (item.id) {
    focusUtils.focusById(item.id);
  } else if (item.element) {
    focusUtils.focusElement(item.element);
  }
}
function handleCustomKeyNoSelection(event, key, items, preventDefault, customKeys) {
  if (!customKeys[key]) {
    return false;
  }
  if (preventDefault) event.preventDefault();
  const firstIndex = items.findIndex((item) => isItemNavigable(item));
  if (firstIndex !== -1) {
    customKeys[key](items[firstIndex], firstIndex);
  }
  return true;
}
function handleArrowKeyNoSelection(event, key, items, preventDefault, onFocusChange) {
  const isForwardKey = key === "ArrowDown" || key === "ArrowRight";
  const isBackwardKey = key === "ArrowUp" || key === "ArrowLeft";
  if (isForwardKey) {
    const firstIndex = items.findIndex((item) => isItemNavigable(item));
    if (firstIndex !== -1) {
      if (preventDefault) event.preventDefault();
      handleItemFocusChange(items[firstIndex], firstIndex, onFocusChange);
    }
    return true;
  }
  if (isBackwardKey) {
    const lastIndex = [...items].reverse().findIndex((item) => isItemNavigable(item));
    if (lastIndex !== -1) {
      const actualLastIndex = items.length - 1 - lastIndex;
      if (preventDefault) event.preventDefault();
      handleItemFocusChange(items[actualLastIndex], actualLastIndex, onFocusChange);
    }
    return true;
  }
  return false;
}
function handleNoSelectionNavigation(event, key, items, enabledKeys, preventDefault, customKeys, onFocusChange) {
  if (handleCustomKeyNoSelection(event, key, items, preventDefault, customKeys)) {
    return true;
  }
  if (handleArrowKeyNoSelection(event, key, items, preventDefault, onFocusChange)) {
    return true;
  }
  return enabledKeys.includes(key);
}
function createKeyboardNavigationHandler(items, currentIndex, config = {}, callbacks = {}) {
  const {
    direction = "horizontal",
    wrap = false,
    preventDefault = true,
    customKeys = {},
    enabledKeys = getDefaultEnabledKeys(direction)
  } = config;
  const { onActivate, onFocusChange, onUnhandledKey } = callbacks;
  return (event) => {
    const key = event.key;
    if (currentIndex < 0) {
      handleNoSelectionNavigation(
        event,
        key,
        items,
        enabledKeys,
        preventDefault,
        customKeys,
        onFocusChange
      );
      return;
    }
    if (currentIndex >= items.length) {
      return;
    }
    const currentItem = items[currentIndex];
    if (customKeys[key]) {
      if (preventDefault) {
        event.preventDefault();
      }
      customKeys[key](currentItem, currentIndex);
      return;
    }
    if (!enabledKeys.includes(key)) {
      onUnhandledKey?.(key, currentItem, currentIndex);
      return;
    }
    if (preventDefault) {
      event.preventDefault();
    }
    handleNavigationKey(key, items, currentIndex, direction, wrap, onActivate, onFocusChange);
  };
}

export { createKeyboardNavigationHandler, focusUtils };
