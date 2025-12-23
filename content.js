(function () {
  "use strict";

  const TARGET_CHANNEL_HANDLE = "@KunalKamra" || "@dhruvrathee"; //@channel_name
  const TARGET_CHANNEL_URL = "https://www.youtube.com/@KunalKamra" || "https://www.youtube.com/@dhruvrathee"; //"https://www.youtube.com/@channel_name"

  let currentVideoId = null;
  let audioElement = null;
  let userInteracted = false;
  let observer = null;
  let urlCheckInterval = null;
  let videoListenersAttached = new WeakSet();
  let videoMuted = false;

  function normalizeChannelUrl(url) {
    if (!url) return null;

    url = url.replace(/^https?:\/\/(www\.)?youtube\.com/, "");

    if (url.startsWith("/@")) {
      return url.toLowerCase();
    }

    return url.toLowerCase();
  }

  function getChannelInfo() {
    const ownerLink =
      document.querySelector('ytd-video-owner-renderer a[href*="/@"]') ||
      document.querySelector('ytd-channel-name a[href*="/@"]') ||
      document.querySelector('#owner-sub-count a[href*="/@"]') ||
      document.querySelector('ytd-watch-metadata #owner a[href*="/@"]');

    if (ownerLink) {
      const href = ownerLink.getAttribute("href");
      if (href) {
        const fullUrl = href.startsWith("http")
          ? href
          : `https://www.youtube.com${href}`;
        return {
          url: fullUrl,
          handle: normalizeChannelUrl(href),
        };
      }
    }

    const metaLink = document.querySelector('ytd-watch-metadata a[href*="/@"]');
    if (metaLink) {
      const href = metaLink.getAttribute("href");
      if (href) {
        const fullUrl = href.startsWith("http")
          ? href
          : `https://www.youtube.com${href}`;
        return {
          url: fullUrl,
          handle: normalizeChannelUrl(href),
        };
      }
    }

    if (window.location.pathname.startsWith("/@")) {
      return {
        url: window.location.href,
        handle: normalizeChannelUrl(window.location.pathname),
      };
    }

    return null;
  }

  function isTargetChannel() {
    const channelInfo = getChannelInfo();
    if (!channelInfo) return false;

    const targetHandle = normalizeChannelUrl(
      `/@${TARGET_CHANNEL_HANDLE.replace("@", "")}`
    );
    if (channelInfo.handle === targetHandle) {
      return true;
    }

    const normalizedTarget = normalizeChannelUrl(TARGET_CHANNEL_URL);
    if (channelInfo.handle === normalizedTarget) {
      return true;
    }

    return false;
  }

  function getVideoId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("v");
  }

  function initAudio() {
    if (audioElement) return;

    const soundUrl = chrome.runtime.getURL("sound.mp3");
    audioElement = new Audio(soundUrl);
    audioElement.volume = 0.5;
    audioElement.loop = true;
  }

  function muteVideoIfNeeded() {
    const video = document.querySelector("video");
    if (!video) return;

    if (isTargetChannel()) {
      if (!video.muted) {
        video.muted = true;
      }
      videoMuted = true;
    } else {
      if (videoMuted && video.muted) {
        video.muted = false;
      }
      videoMuted = false;
    }
  }

  function syncSoundWithVideo() {
    const video = document.querySelector("video");
    if (!video) return;

    if (!isTargetChannel()) {
      if (audioElement && !audioElement.paused) {
        audioElement.pause();
      }
      return;
    }

    muteVideoIfNeeded();

    if (!userInteracted) return;

    initAudio();
    if (!audioElement) return;

    if (!video.paused && audioElement.paused) {
      audioElement.play().catch((err) => {
        console.warn("Could not play sound:", err);
      });
    } else if (video.paused && !audioElement.paused) {
      audioElement.pause();
    }
  }

  function resetForNewVideo() {
    const newVideoId = getVideoId();

    if (newVideoId !== currentVideoId) {
      currentVideoId = newVideoId;
      videoMuted = false;

      if (audioElement && !audioElement.paused) {
        audioElement.pause();
      }
    }
  }

  function handleVideoPlay() {
    resetForNewVideo();
    syncSoundWithVideo();
  }

  function handleVideoPause() {
    syncSoundWithVideo();
  }

  function setupVideoListeners() {
    const video = document.querySelector("video");
    if (!video) return;

    if (videoListenersAttached.has(video)) return;
    videoListenersAttached.add(video);

    video.addEventListener("play", handleVideoPlay, { once: false });
    video.addEventListener("pause", handleVideoPause, { once: false });

    syncSoundWithVideo();
  }

  function watchForVideo() {
    const video = document.querySelector("video");
    if (video) {
      setupVideoListeners();
      muteVideoIfNeeded();
    }

    if (observer) {
      observer.disconnect();
    }

    observer = new MutationObserver((mutations) => {
      const video = document.querySelector("video");
      if (video) {
        setupVideoListeners();
        muteVideoIfNeeded();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    setInterval(() => {
      if (window.location.pathname === "/watch") {
        muteVideoIfNeeded();
        syncSoundWithVideo();
      }
    }, 2000);
  }

  function handleSPANavigation() {
    let lastVideoId = getVideoId();

    if (urlCheckInterval) {
      clearInterval(urlCheckInterval);
    }

    urlCheckInterval = setInterval(() => {
      if (window.location.pathname === "/watch") {
        const currentVideoId = getVideoId();

        if (currentVideoId && currentVideoId !== lastVideoId) {
          lastVideoId = currentVideoId;
          resetForNewVideo();
          setTimeout(() => {
            setupVideoListeners();
          }, 500);
        }
      } else {
        lastVideoId = null;
      }
    }, 1000);

    window.addEventListener("popstate", () => {
      setTimeout(() => {
        const newVideoId = getVideoId();
        if (newVideoId !== lastVideoId) {
          lastVideoId = newVideoId;
          resetForNewVideo();
          setupVideoListeners();
        }
      }, 500);
    });
  }

  function markUserInteraction() {
    userInteracted = true;
    initAudio();
    syncSoundWithVideo();
  }

  function init() {
    ["click", "keydown", "touchstart"].forEach((eventType) => {
      document.addEventListener(eventType, markUserInteraction, { once: true });
    });

    handleSPANavigation();
    watchForVideo();

    setTimeout(() => {
      setupVideoListeners();
    }, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
