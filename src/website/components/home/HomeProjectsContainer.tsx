"use client";

import { useState } from "react";
import Image from "next/image";
import Button from "@/website/components/common/Button";
import Modal from "@/website/components/common/Modal";
import ScrollDownIndicator from "../common/ScrollDownIndicator";
import Watermark from "../common/Watermark";

export interface HomeProjectsItem {
  mediaType: "video" | "image";
  files: {
    desktop: string;
    mobile: string;
    videoSrc?: string;
    poster?: string;
    logo?: string;
  };
  watermark: string;
  alt: string;
  location: string;
  name: string;
  slug: string;
}

export interface HomeProjectsContainerProps {
  data?: HomeProjectsItem[];
  className?: string;
}

export default function HomeProjectsContainer({
  data = [],
  className = "",
}: HomeProjectsContainerProps) {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  if (!data || data.length === 0) return null;

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {data.map((item, index) => (
        <HomeProjectCard
          key={item.slug || index}
          data={item}
          index={index}
          total={data.length}
          onWatchVideo={() => {
            if (item.files?.videoSrc) {
              setActiveVideo(item.files.videoSrc);
            }
          }}
        />
      ))}

      {/* Final Stack Card: Discover Overlay on the last card */}
      <HomeProjectOverlayCard totalCards={data.length} />

      {/* Video Modal if user clicks WATCH VIDEO */}
      <Modal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        className="aspect-video bg-black"
      >
        {activeVideo && (
          <video
            src={activeVideo}
            controls
            autoPlay
            className="w-full h-full object-contain"
          />
        )}
      </Modal>
    </div>
  );
}

const HomeProjectCard = ({
  data,
  index,
  total,
  onWatchVideo,
}: {
  data: HomeProjectsItem;
  index: number;
  total: number;
  onWatchVideo?: () => void;
}) => {
  const { files, name, slug } = data;
  const imgSrc = files?.desktop || "/home/projects/iris.webp";
  const imgSrcMb =
    files?.mobile || files?.desktop || "/home/projects/iris-mb.webp";
  const logoSrc = files?.logo || "";
  const hasVideo = !!files?.videoSrc;

  return (
    <div
      data-project-index={index}
      className="home-project-card absolute inset-0 w-full h-full overflow-hidden bg-[#F5F0E7] will-change-transform"
      style={{
        zIndex: 10 + index,
      }}
    >
      {/* Background Project Image in Full View */}
      <div className="absolute inset-0 w-full h-full">
        <Image
          src={imgSrc}
          alt={data.alt || `${name} project by Raghava`}
          fill
          priority={index === 0}
          sizes="100vw"
          className="object-cover object-center hidden lg:block"
        />
        <Image
          src={imgSrcMb}
          alt={data.alt || `${name} project by Raghava`}
          fill
          priority={index === 0}
          sizes="100vw"
          className="object-cover object-center lg:hidden"
        />
      </div>

      {/* UI Elements Layer */}
      <div className="relative z-20 w-full h-full pointer-events-none select-none">
        {/* Top-Left: Project Logo / Wordmark */}
        <div className="absolute top-8 left-8 sm:top-12 sm:left-12 lg:top-16 lg:left-16 flex flex-col pointer-events-auto">
          {logoSrc && (
            <>
              {/* <Image
                src={logoSrc}
                width={100}
                height={100}
                className="w-20"
                alt="logo"
              /> */}
              <img
                src={logoSrc}
                className="w-full max-w-[60%] lg:max-w-auto"
                alt="logo"
              />
            </>
          )}
        </div>

        {/* Top-Right: Large Serif Heading + Explore Project Link */}
        <div className="absolute top-8 right-8 sm:top-12 sm:right-12 lg:top-16 lg:right-16 flex flex-col items-end pointer-events-auto">
          <h2 className="font-ramillas text-4xl md:text-7xl lg:text-8xl text-[#252824] tracking-tight uppercase leading-none font-light hidden lg:block">
            {name}
          </h2>
          <Button
            href={`${slug || name.toLowerCase()}`}
            variant="dark"
            className="mt-4 sm:mt-6"
            textColor="lg:text-inherit text-white"
            showUnderline
            iconInvert="lg:invert-[unset] invert-100"
          >
            EXPLORE PROJECT
          </Button>
        </div>

        {/* Bottom-Left: Watch Video Trigger */}
        {hasVideo && (
          <div className="absolute bottom-12 left-8 sm:left-12 lg:bottom-14 lg:left-16 pointer-events-auto z-12">
            <Button
              onClick={onWatchVideo}
              showUnderline
              variant="white"
              iconInvert="invert-100"
            >
              WATCH VIDEO
            </Button>
          </div>
        )}

        {/* Bottom-Right: Slide Counter (e.g. 1 / 3) */}
        <div className="hidden lg:block absolute bottom-12 right-8 sm:right-12 lg:bottom-14 lg:right-16 pointer-events-auto z-12">
          <span className="font-jost text-xs sm:text-sm tracking-[0.22em] text-white font-medium">
            {index + 1} / {total}
          </span>
        </div>
        <ScrollDownIndicator
          text="keep scrolling"
          color="text-white"
          position="bottom-9 lg:bottom-6 lg:left-0 right-6 lg:right-0 z-12"
          iconType="arrow"
        />
        {/* Sits below the slide counter / scroll indicator in the bottom-right */}
        <Watermark
          label={data.watermark || "Artistic Impression"}
          position="bottom-3 right-4 sm:right-6 lg:bottom-4 lg:right-8"
        />
        {/* Bottom subtle gradient overlay for indicator legibility */}
        <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-t from-black/75 via-black/35 to-transparent pointer-events-none z-10" />
      </div>
    </div>
  );
};

const HomeProjectOverlayCard = ({ totalCards }: { totalCards: number }) => {
  return (
    <div
      className="home-project-card home-project-overlay-card absolute inset-0 w-full h-full overflow-hidden will-change-transform pointer-events-none"
      style={{
        zIndex: 10 + totalCards,
      }}
    >
      {/* Dark gradient + masked backdrop blur over lower 65% of the card */}
      <div
        className="home-project-overlay-backdrop absolute inset-x-0 bottom-0 h-[65%] pointer-events-none opacity-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 100%)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
          maskImage: "linear-gradient(to top, black 50%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 50%, transparent 100%)",
        }}
      />

      {/* UI Elements Layer */}
      <div className="relative z-20 w-full h-full pointer-events-none">
        {/* Centered / Left-of-center Manifesto: THERE IS MORE TO Discover */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-full max-w-7xl px-5 sm:px-12 lg:px-16 pt-[45vh]">
            <div className="max-w-xl mx-auto">
              <h3 className="home-project-overlay-top font-ramillas text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] text-white tracking-wide lg:tracking-[0.16em] uppercase font-normal leading-tight  opacity-0 will-change-transform">
                THERE IS MORE TO
              </h3>
              <span className="home-project-overlay-bottom font-altesse text-6xl sm:text-7xl md:text-8xl lg:text-[8.5rem] text-white leading-none block capitalize mt-4 md:mt-7 ml-23 sm:ml-28 md:ml-36 lg:ml-40 opacity-0 will-change-transform">
                Discover
              </span>
            </div>
          </div>
        </div>

        {/* Bottom-Right: View All Projects CTA */}
        <div className="home-project-overlay-cta absolute bottom-23 right-8 sm:bottom-12 sm:right-12 lg:bottom-26 lg:right-18 pointer-events-none opacity-0 will-change-transform">
          <Button
            href="/projects"
            variant="white"
            showUnderline
            iconInvert="invert-100"
          >
            VIEW ALL PROJECTS
          </Button>
        </div>
      </div>
    </div>
  );
};
