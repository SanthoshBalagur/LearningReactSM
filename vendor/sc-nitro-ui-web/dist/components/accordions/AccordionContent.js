import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { useState, useRef, useEffect } from 'react';
import styles from './Accordions.module.scss.js';

const AccordionContent = ({
  isOpen,
  useContentGap,
  content,
  animation
}) => {
  const [expandHeight, setExpandHeight] = useState(0);
  const contentRef = useRef(null);
  useEffect(() => {
    if (!animation) {
      setExpandHeight(isOpen ? "auto" : 0);
      return;
    }
    if (!contentRef.current) {
      return;
    }
    setExpandHeight(isOpen ? contentRef.current.offsetHeight : 0);
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const resizeObserver = new ResizeObserver(() => {
      if (contentRef.current && isOpen) {
        setExpandHeight(contentRef.current.offsetHeight);
      }
    });
    resizeObserver.observe(contentRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, [isOpen, animation]);
  return /* @__PURE__ */ jsx("div", { className: classNames(styles.accordionContent), style: { height: expandHeight }, children: /* @__PURE__ */ jsx("div", { className: classNames(useContentGap ? styles.contentGap : void 0), ref: contentRef, children: content }) });
};

export { AccordionContent as default };
