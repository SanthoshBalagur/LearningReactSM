import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import styles from './BubbleCornerCard.module.scss.js';

const BubbleCornerCard = ({
  children,
  variant = "light",
  className,
  scrollable = false,
  hideCornerBubble = false,
  growContent = false
}) => {
  const containerClassName = classNames(styles.container, styles[variant], className, {
    [styles.growContent]: growContent,
    [styles.hideCornerBubble]: hideCornerBubble,
    [styles.scrollable]: scrollable
  });
  return /* @__PURE__ */ jsx("div", { className: containerClassName, children });
};

export { BubbleCornerCard };
