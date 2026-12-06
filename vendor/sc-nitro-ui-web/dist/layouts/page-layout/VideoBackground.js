import { jsx } from 'react/jsx-runtime';
import { useRef, useState, useEffect } from 'react';
import styles from './VideoBackground.module.scss.js';

const needsBlobUrl = () => {
  const isFileProtocol = window.location.protocol === "file:";
  const isIOS = window.device?.platform === "iOS";
  return isFileProtocol && isIOS;
};
const VideoBackground = ({ src, poster }) => {
  const videoRef = useRef(null);
  const posterImage = poster ?? void 0;
  const originalSrc = src ?? "./static/videos/background-video.mp4";
  const [videoSrc, setVideoSrc] = useState(() => {
    if (!needsBlobUrl()) {
      return originalSrc;
    }
  });
  useEffect(() => {
    if (!needsBlobUrl()) {
      return;
    }
    let blobUrl = null;
    let cancelled = false;
    const loadVideo = async () => {
      try {
        const response = await fetch(originalSrc);
        if (!response.ok) throw new Error(`Failed to fetch video: ${response.status}`);
        const blob = await response.blob();
        if (cancelled) return;
        blobUrl = URL.createObjectURL(blob);
        setVideoSrc(blobUrl);
      } catch (error) {
        console.debug("Video fetch failed, falling back to direct src:", error);
        if (!cancelled) {
          setVideoSrc(originalSrc);
        }
      }
    };
    void loadVideo();
    return () => {
      cancelled = true;
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [originalSrc]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    video.setAttribute("muted", "");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x-webkit-airplay", "deny");
    video.muted = true;
    const attemptPlay = () => {
      if (!video.paused) return;
      video.play()?.catch((error) => {
        console.debug("Video autoplay was prevented:", error);
      });
    };
    const onUserGesture = () => attemptPlay();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") attemptPlay();
    };
    const onPause = () => {
      if (!video.ended) attemptPlay();
    };
    const handleLoadedData = () => attemptPlay();
    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("pointerdown", onUserGesture, { capture: true, passive: true });
    document.addEventListener("keydown", onUserGesture, { capture: true });
    if (video.readyState >= 2) attemptPlay();
    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("pointerdown", onUserGesture, { capture: true });
      document.removeEventListener("keydown", onUserGesture, { capture: true });
    };
  }, [videoSrc]);
  return /* @__PURE__ */ jsx(
    "video",
    {
      ref: videoRef,
      className: styles.video,
      muted: true,
      loop: true,
      autoPlay: true,
      controls: false,
      controlsList: "nodownload nofullscreen noremoteplayback",
      preload: "auto",
      poster: posterImage,
      playsInline: true,
      src: videoSrc,
      "aria-hidden": "true",
      tabIndex: -1,
      "x5-playsinline": "true",
      "x5-video-player-type": "h5",
      "x5-video-player-fullscreen": "false",
      disablePictureInPicture: true,
      disableRemotePlayback: true
    }
  );
};

export { VideoBackground };
