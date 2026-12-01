"use client";

import Image from "next/image";

interface ErrorProps {
  error?: Error & { digest?: string };
  reset?: () => void;
}

export default function Error({ reset }: ErrorProps) {
  const handleTryAgain = () => {
    if (reset) {
      reset();
    } else {
      window.location.reload();
    }
  };

  const handleReset = () => {
    if (reset) {
      reset();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <main className="relative w-full min-h-screen flex items-center justify-center overflow-hidden px-4">
      {/* Background Image */}
      <Image
        src="/common/main-bg.webp"
        alt="Background"
        fill
        priority
        sizes="100vw"
        className="object-cover -z-20"
      />

      {/* Centered Content */}
      <div className="relative z-10 max-w-2lg w-full text-center flex flex-col items-center gap-6 p-8 sm:p-10 ">
        <h1 className="text-3xl sm:text-4xl font-serif text-white tracking-wide">
          Unable to load
        </h1>
        <p className="text-base text-zinc-300 font-light max-w-md">
          Please try the page again or reset your session.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={handleTryAgain}
            className="inline-flex items-center justify-center px-7 py-3 text-xs uppercase tracking-widest font-medium text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-sm transition-all duration-200 rounded-sm cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center px-7 py-3 text-xs uppercase tracking-widest font-medium text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-sm transition-all duration-200 rounded-sm cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </main>
  );
}
