import { useRef, useEffect, useCallback } from 'react';
import { createKeyboardNavigationHandler, focusUtils } from './keyboard-navigation.js';

function useKeyboardNavigation(props) {
  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });
  const handleKeyDown = useCallback(
    (event) => {
      const currentProps = propsRef.current;
      currentProps.originalOnKeyDown?.(event);
      if (event.defaultPrevented) {
        return;
      }
      const isA11yEnabled = currentProps.enableKeyboardNavigation;
      if (isA11yEnabled) {
        const handler = createKeyboardNavigationHandler(
          currentProps.items,
          currentProps.currentIndex,
          {
            direction: currentProps.direction ?? "horizontal",
            wrap: currentProps.wrap ?? false,
            preventDefault: currentProps.preventDefault ?? true,
            customKeys: currentProps.customKeys,
            enabledKeys: currentProps.enabledKeys
          },
          {
            onActivate: currentProps.onActivate,
            onFocusChange: currentProps.onFocusChange,
            onUnhandledKey: currentProps.onUnhandledKey
          }
        );
        handler(event);
      }
    },
    []
    // Empty deps - handler is stable, reads from ref
  );
  const focusItem = useCallback((index) => {
    const items = propsRef.current.items;
    if (index < 0 || index >= items.length) {
      return false;
    }
    const item = items[index];
    if (item?.id) {
      return focusUtils.focusById(item.id);
    } else if (item?.element) {
      return focusUtils.focusElement(item.element);
    }
    return false;
  }, []);
  const getNavigableItems = useCallback(() => {
    return propsRef.current.items.filter((item) => !item.disabled && !item.hidden);
  }, []);
  const getItemIndex = useCallback((id) => {
    return propsRef.current.items.findIndex((item) => item.id === id);
  }, []);
  return {
    /** Combined keydown handler that respects original handler */
    handleKeyDown,
    /** Focus a specific item by index */
    focusItem,
    /** Get all navigable (non-disabled, non-hidden) items */
    getNavigableItems,
    /** Get item index by ID */
    getItemIndex,
    /** Navigation utilities */
    utils: focusUtils
  };
}

export { useKeyboardNavigation };
