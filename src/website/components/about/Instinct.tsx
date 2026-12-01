import Image from "next/image";

export interface InstinctData {
  heading: {
    line1: string;
    line2: string;
    cursive: string;
  };
  description: string;
  backgroundImage?: string;
  backgroundImageMb?: string;
  alt?: string;
}

export interface InstinctProps {
  data: InstinctData;
  isStandalone?: boolean;
}

export default function Instinct({
  data,
  isStandalone = false,
}: InstinctProps) {
  const cardContent = (
    <div className="bg-white max-w-[600px] min-h-[70svh] lg:min-h-[85vh] max-h-[92svh] w-[calc(100%-2rem)] sm:w-full p-6 sm:p-12 md:p-14 lg:p-16 relative z-20 mx-4 sm:mx-6 flex flex-col items-center justify-center text-center overflow-hidden">
      <div className="w-full flex justify-center">
        <div className="relative inline-flex flex-col items-start text-left">
          <span className="font-ramillas text-xl min-[400px]:text-2xl sm:text-3xl lg:text-[40px] xl:text-[44px] uppercase text-[#252824] leading-normal">
            {data.heading.line1}
          </span>

          <div className="relative mt-1 sm:mt-2">
            <span className="font-altesse text-[17vw] sm:text-7xl md:text-8xl lg:text-[108px] xl:text-[136px] text-secondary leading-none block select-none py-1 -translate-x-3 sm:-translate-x-6">
              {data.heading.cursive}
            </span>
            <span className="font-ramillas text-xl min-[400px]:text-2xl sm:text-3xl lg:text-[40px] xl:text-[44px] uppercase text-[#252824] leading-normal absolute -right-2 sm:-right-8 -top-1 sm:-top-3 lg:-top-4 whitespace-nowrap">
              {data.heading.line2}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[495px] mx-auto mt-6 sm:mt-12 lg:mt-14 text-left">
        <p className="font-jost text-xs sm:text-sm leading-relaxed lg:leading-7 text-[#252824] font-light text-left sm:text-justify">
          {data.description}
        </p>
      </div>
    </div>
  );

  if (isStandalone) {
    return (
      <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-[#F5F0E7]">
        {data.backgroundImage && (
          <Image
            src={data.backgroundImage}
            alt={data.alt || "Animal Instinct"}
            fill
            priority
            sizes="100vw"
            className={`object-cover object-top ${
              data.backgroundImageMb ? "hidden sm:block" : ""
            }`}
          />
        )}
        {data.backgroundImageMb && (
          <Image
            src={data.backgroundImageMb}
            alt={data.alt || "Animal Instinct"}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top block sm:hidden"
          />
        )}
        <div className="absolute inset-0 bg-black/20 z-10" />
        <div className="relative z-20">{cardContent}</div>
      </section>
    );
  }

  return cardContent;
}
