import { jsx } from 'react/jsx-runtime';
import { useRef, useCallback, useMemo } from 'react';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import styles from './IndexBar.module.scss.js';

const IndexBar = ({
  letters,
  activeLetter,
  onLetterSelect,
  className,
  enableKeyboardNavigation = false,
  "aria-label": ariaLabel = "Alphabet index navigation"
}) => {
  const indexBarRef = useRef(null);
  const getLetterByPosition = useCallback(
    (clientY) => {
      if (!indexBarRef.current || letters.length === 0) return null;
      const rect = indexBarRef.current.getBoundingClientRect();
      const itemHeight = rect.height / letters.length;
      const index = Math.floor((clientY - rect.top) / itemHeight);
      if (index >= 0 && index < letters.length) {
        return letters[index];
      }
      return null;
    },
    [letters]
  );
  const handleTouch = useCallback(
    (e) => {
      const touch = e.touches[0];
      const letter = getLetterByPosition(touch.clientY);
      if (letter) onLetterSelect(letter);
    },
    [getLetterByPosition, onLetterSelect]
  );
  const handleMouseMove = useCallback(
    (e) => {
      if (e.buttons !== 1) return;
      const letter = getLetterByPosition(e.clientY);
      if (letter) onLetterSelect(letter);
    },
    [getLetterByPosition, onLetterSelect]
  );
  const indexNavigationItems = useMemo(
    () => letters.map((letter) => ({
      id: `index-${letter}`,
      element: null,
      disabled: false
    })),
    [letters]
  );
  const handleIndexActivation = useCallback(
    (_item, index) => {
      const letter = letters[index];
      if (letter) {
        onLetterSelect(letter);
      }
    },
    [letters, onLetterSelect]
  );
  const { handleKeyDown: handleIndexKeyDown } = useKeyboardNavigation({
    items: indexNavigationItems,
    currentIndex: 0,
    direction: "vertical",
    wrap: true,
    onActivate: handleIndexActivation,
    onUnhandledKey: () => {
    },
    enabledKeys: ["ArrowUp", "ArrowDown", "Enter", " ", "Home", "End"],
    enableKeyboardNavigation
  });
  if (letters.length === 0) {
    return null;
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: `${styles.indexBar} ${className ?? ""}`,
      ref: indexBarRef,
      role: "navigation",
      "aria-label": ariaLabel,
      onTouchStart: handleTouch,
      onTouchMove: handleTouch,
      onMouseDown: handleMouseMove,
      onMouseMove: handleMouseMove,
      children: letters.map((letter) => /* @__PURE__ */ jsx(
        "div",
        {
          id: `index-${letter}`,
          className: `${styles.indexBarItem} ${activeLetter === letter ? styles.active : ""}`,
          role: "button",
          tabIndex: enableKeyboardNavigation ? 0 : -1,
          onClick: () => onLetterSelect(letter),
          onKeyDown: handleIndexKeyDown,
          "aria-label": letter,
          "aria-current": activeLetter === letter ? "true" : void 0,
          children: letter
        },
        letter
      ))
    }
  );
};
IndexBar.displayName = "IndexBar";

export { IndexBar };
