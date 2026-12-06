import { useMediaQuery } from '../../vendor/react-responsive/dist/esm/index.js';
import { breakpoints } from '../../styles/breakpoints.js';

function useIsDesktop() {
  const isDesktopViewport = useMediaQuery({ minWidth: breakpoints.desktop });
  const isNativeAppWebview = !!window.scBridge?.deviceInfo;
  return isDesktopViewport && !isNativeAppWebview;
}

export { useIsDesktop };
