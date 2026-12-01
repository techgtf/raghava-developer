import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/website/fonts/fonts";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Raghava",
  description: "Raghava Developer",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full antialiased ${fontVariables}`}>
      <body className="min-h-full flex flex-col font-sans">
        <Toaster
          position="top-right"
          containerStyle={{
            zIndex: 99999999,
          }}
        />
        {children}
      </body>
    </html>
  );
}
