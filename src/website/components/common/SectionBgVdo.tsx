"use client";

import React, { useEffect, useRef } from "react";

const VIDEO_SRC = "/common/sections-bg.mp4";

const EDGE_FADE =
  "linear-gradient(180deg, rgba(245, 240, 231, 0) 76.32%, #F5F0E7 100%), linear-gradient(90deg, rgba(245, 240, 231, 0) 85.94%, #F5F0E7 100%), linear-gradient(180deg, #F5F0E7 0%, rgba(245, 240, 231, 0) 14.55%)";

interface SectionBgVdoProps {
  sizes?: string;
  // Rotation/scale applied to the video only (e.g. "-rotate-145"), so the
  // mask layers stay unrotated.
  videoClassName?: string;
  // Linear edge-fade gradients (rotate together with the video). On by default;
  // pass edgeFade={false} for the old radial mask + edge blur.
  edgeFade?: boolean;
}

// Lazily attaches the source only when the video nears the viewport and
// pauses it when off-screen, so many instances on one page stay cheap.
function useLazyVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.getAttribute("src")) {
            video.src = VIDEO_SRC;
            video.load();
          }
          video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return videoRef;
}

export default function SectionBgVdo({
  sizes = "w-80 h-53 lg:w-142.25 lg:h-94.75",
  videoClassName = "",
  edgeFade = true,
}: SectionBgVdoProps) {
  const videoRef = useLazyVideo();

  if (edgeFade) {
    return (
      <div className={`relative ${sizes} ${videoClassName}`}>
        <video
          ref={videoRef}
          preload="none"
          muted
          loop
          playsInline
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: EDGE_FADE }}
        />
      </div>
    );
  }

  return (
    // Wrap the video in a container that forces an outer blur mask
    <div
      className={`relative ${sizes}  overflow-hidden
                    [mask-image:radial-gradient(circle_at_center,black_40%,transparent_95%)]
                    [-webkit-mask-image:radial-gradient(circle_at_center,black_40%,transparent_95%)]`}
    >
      <video
        ref={videoRef}
        preload="none"
        muted
        loop
        playsInline
        aria-hidden="true"
        className={`w-full h-full object-cover ${videoClassName}`}
      />

      {/* Edge defocus layer to smudge out the hard rectangular line */}
      <div
        className="absolute inset-0 pointer-events-none backdrop-blur-md
                      [mask-image:radial-gradient(circle_at_center,transparent_40%,black_90%)]
                      [-webkit-mask-image:radial-gradient(circle_at_center,transparent_40%,black_90%)]"
      />
    </div>
  );
}
