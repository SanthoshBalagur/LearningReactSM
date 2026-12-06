import { jsx } from 'react/jsx-runtime';
import { useRef, useMemo, useContext, useEffect, createContext } from 'react';

const OverlayEffectsContext = createContext(null);
const OverlayEffectsProvider = ({
  onOpen,
  onClose,
  children
}) => {
  const openCountRef = useRef(0);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  onOpenRef.current = onOpen;
  onCloseRef.current = onClose;
  const value = useMemo(
    () => ({
      onOverlayOpen: () => {
        openCountRef.current += 1;
        if (openCountRef.current === 1) {
          onOpenRef.current?.();
        }
      },
      onOverlayClose: () => {
        openCountRef.current -= 1;
        if (openCountRef.current === 0) {
          onCloseRef.current?.();
        }
      }
    }),
    []
  );
  return /* @__PURE__ */ jsx(OverlayEffectsContext.Provider, { value, children });
};
OverlayEffectsProvider.displayName = "OverlayEffectsProvider";
const useOverlayEffect = (isOpen) => {
  const ctx = useContext(OverlayEffectsContext);
  const warnedRef = useRef(false);
  useEffect(() => {
    if (!isOpen) return;
    if (!ctx) {
      if (process.env.NODE_ENV !== "production" && !warnedRef.current) {
        warnedRef.current = true;
        console.warn(
          "An overlay is open but no <OverlayEffectsProvider> was found above it. Host app will not receive overlay open/close notifications."
        );
      }
      return;
    }
    ctx.onOverlayOpen();
    return () => {
      ctx.onOverlayClose();
    };
  }, [isOpen, ctx]);
};

export { OverlayEffectsProvider, useOverlayEffect };
