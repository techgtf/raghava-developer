import Image from "next/image";
import Watermark from "@/website/components/common/Watermark";

export interface AboutData {
  tagline: string;
  established: string;
  heading: {
    line1: string;
    line2: string;
    cursive: string;
  };
  topRight: {
    image: string;
    alt: string;
    description: string;
    watermark?: string;
  };
  bottomLeft: {
    image: string;
    alt: string;
    description: string;
    watermark?: string;
  };
  bottomRightImage?: {
    src: string;
    alt: string;
  };
}

export interface AboutProps {
  data: AboutData;
  showAnimalImage?: boolean;
}

export default function About({ data, showAnimalImage = false }: AboutProps) {
  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none overflow-hidden">
      {/* ================= TOP ROW ================= */}
      <div className="app-container w-full flex justify-between items-start gap-3">
        {/* Top-Left */}
        <div
          data-about-top-left
          className="flex flex-col items-start pt-6 sm:pt-14 lg:pt-20 xl:pt-24 z-10 relative will-change-[opacity,transform] max-w-[46vw] sm:max-w-none"
        >
          <span className="font-ramillas text-[11px] sm:text-xs lg:text-base uppercase text-[#252824] font-normal">
            {data.tagline}
          </span>
          <span className="font-jost text-[10px] sm:text-[11px] lg:text-[13px] uppercase tracking-[2px] text-[#252824] font-medium mt-5 sm:mt-12 lg:mt-16 xl:mt-20 ml-6 sm:ml-24 lg:ml-32 xl:ml-38">
            {data.established}
          </span>
        </div>

        {/* Top-Right */}
        <div
          data-about-top-right
          style={{ transform: "translateY(115vh)" }}
          className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4 lg:gap-6 z-30 relative will-change-[transform,opacity]"
        >
          <div className="relative w-[34vw] sm:w-[150px] md:w-[190px] lg:w-[230px] xl:w-[250px] max-h-[300px] aspect-[1189/1323] overflow-hidden shadow-sm shrink-0">
            <Image
              src={data.topRight.image}
              alt={data.topRight.alt}
              fill
              priority
              sizes="(max-width: 640px) 34vw, (max-width: 1024px) 190px, 260px"
              className="object-cover object-center"
            />
            <Watermark label={data.topRight.watermark} />
          </div>
          <p className="font-jost text-[10px] sm:text-xs lg:text-[13px] leading-[1.35] sm:leading-normal lg:leading-5.5 text-[#252824] max-w-[42vw] sm:max-w-[170px] lg:max-w-[266px] font-light text-right sm:text-left">
            {data.topRight.description}
          </p>
        </div>
      </div>

      {/* ================= CENTER HERO TITLE ================= */}
      <div
        data-about-center
        className="absolute inset-0 m-auto w-fit h-fit flex flex-col items-center justify-center pointer-events-none z-10 px-4 will-change-[opacity,transform]"
      >
        <div className="text-center relative inline-flex flex-col items-start">
          <span className="font-ramillas text-xl min-[400px]:text-2xl sm:text-2xl md:text-3xl lg:text-[44px] sm:ml-4 md:ml-5 lg:ml-8 uppercase text-[#252824] leading-normal">
            {data.heading.line1}
          </span>

          <div className="relative mt-1 sm:mt-2 lg:mt-3">
            <span className="font-altesse text-[17vw] sm:text-[84px] md:text-[104px] lg:text-[120px] xl:text-[145px] text-primary leading-[0.75] block select-none py-1 sm:py-2">
              {data.heading.cursive}
            </span>
            <span className="font-ramillas text-xl min-[400px]:text-2xl sm:text-2xl md:text-3xl lg:text-[44px] uppercase text-[#252824] leading-normal absolute -right-20 lg:-right-30 -top-2 sm:-top-3 md:-top-4 lg:-top-5 whitespace-nowrap">
              {data.heading.line2}
            </span>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM ROW ================= */}
      <div className="w-full flex justify-between items-end">
        {/* Bottom-Left */}
        <div className="pl-4 sm:pl-6 lg:pl-[30px] xl:pl-[max(30px,calc((100vw-1440px)/2+30px))]">
          <div
            data-about-bottom-left
            style={{ transform: "translateY(115vh)" }}
            className="flex flex-col-reverse lg:flex-row items-start lg:items-center gap-2 sm:gap-3 lg:gap-6 z-20 relative will-change-[transform,opacity]"
          >
            <div className="relative w-[34vw] sm:w-[150px] md:w-[190px] lg:w-[230px] xl:w-[306px] max-h-[400px] aspect-[1025/1535] overflow-hidden shadow-sm shrink-0">
              <Image
                src={data.bottomLeft.image}
                alt={data.bottomLeft.alt}
                fill
                priority
                sizes="(max-width: 640px) 34vw, (max-width: 1024px) 190px, 260px"
                className="object-cover object-center"
              />
              <Watermark label={data.bottomLeft.watermark} />
            </div>
            <p className="font-jost text-[10px] sm:text-xs lg:text-[13px] leading-[1.35] sm:leading-normal lg:leading-5.5 text-[#252824] max-w-[42vw] sm:max-w-[220px] md:max-w-[250px] lg:max-w-[266px] font-light lg:pt-[20cqh]">
              {data.bottomLeft.description}
            </p>
          </div>
        </div>

        {/* Bottom-Right slot (unchanged) */}
        <div className="relative w-[50vw] sm:w-[42vw] lg:w-[35vw] max-w-[559px] h-[31.3vw] sm:h-[26.3vw] lg:h-[21.9vw] max-h-[277px] pointer-events-none shrink-0">
          {showAnimalImage && data.bottomRightImage?.src && (
            <Image
              src={data.bottomRightImage.src}
              alt={data.bottomRightImage.alt}
              fill
              priority
              sizes="(max-width: 768px) 50vw, 35vw"
              className="object-cover object-top"
            />
          )}
        </div>
      </div>
    </div>
  );
}
