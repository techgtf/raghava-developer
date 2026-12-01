import { Jost } from "next/font/google";
import localFont from "next/font/local";

// 1. Jost - Google Font
export const jost = Jost({
  variable: "--font-jost",

  subsets: ["latin"],
  display: "swap",
});

// 2. Altesse Std - Local Cursive Font
export const altesse = localFont({
  src: "../../../public/fonts/AltesseStdRegular.otf",
  variable: "--font-altesse",
  display: "swap",
});

// 3. TT Ramillas Trl - Local Heading Font
export const ttRamillas = localFont({
  src: [
    {
      path: "../../../public/fonts/tt-ramillas-trl/TTRamillasTrialVariableRoman.ttf",
      style: "normal",
    },
    {
      path: "../../../public/fonts/tt-ramillas-trl/TTRamillasTrialVariableItalic.ttf",
      style: "italic",
    },
  ],
  variable: "--font-ramillas",
  display: "swap",
});

export const fontVariables = `${jost.variable} ${altesse.variable} ${ttRamillas.variable}`;
