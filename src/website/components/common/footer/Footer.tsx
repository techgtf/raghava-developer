"use client";
import Image from "next/image";
import Link from "next/link";
import useSocialMediaLinks from "@/website/hooks/useSocialMediaLinks";
import { RaghavaPagesList } from "../header/Navigations";

export default function Footer() {
  const socialLinks = useSocialMediaLinks();

  return (
    <div className="relative min-h-screen lg:min-h-screen w-full flex items-end ">
      <div className="app-container-small relative w-full pt-2">
        <div className="flex flex-wrap justify-between items-end pb-8 lg:pb-14">
          <div className="lg:max-w-[466px] flex flex-col justify-between gap-y-7 lg:gap-y-10 pb-10 lg:pb-0">
            <Link href="/" className="">
              <Image
                src={"/logo-white.svg"}
                alt="footer logo"
                width={115}
                height={70}
              />
            </Link>
            <div className="text lg:pb-5">
              <h6 className="font-ramillas uppercase text-xl lg:text-2xl">
                REAL ESTATE IS WHAT WE DO. <br /> NOT ALL THAT WE ARE.
              </h6>
              <p className="font-jost font-light pt-3 text-white/90 text-xs lg:text-sm">
                {/* My Scape Road Opposite Medicover Hospital, Financial District,
                Hyderabad – 500032 */}
                Explore the world, the thinking and the possibilities of
                Raghava.
              </p>
            </div>
            <div className="flex items-center gap-3.5 sm:gap-4 pt-1">
              {socialLinks.map((social) => (
                <Link
                  key={social.slug}
                  href={social.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="group relative w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-white/40 hover:border-white transition-all duration-300 flex items-center justify-center shrink-0 overflow-hidden hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(255,255,255,0.18)]"
                >
                  {/* Expanding solid white circle fill on hover */}
                  <span className="absolute inset-0 bg-white rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-out origin-center" />

                  {/* Icon inverting color from white to brand primary (#183c35) on hover */}
                  <span className="relative z-10 text-white group-hover:text-primary transition-colors duration-300 transform group-hover:scale-110 flex items-center justify-center">
                    {social.iconClass === "fb" && (
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03.17-1.4 1.3-1.4H17.5V2.5h-3.13C11.3 2.5 10 3.86 10 6.64v2.86H7v4h3V22h4v-8.5z" />
                      </svg>
                    )}
                    {social.iconClass === "insta" && (
                      <svg
                        className="w-5 h-5 fill-none stroke-current stroke-[1.8]"
                        viewBox="0 0 24 24"
                      >
                        <rect
                          x="2.5"
                          y="2.5"
                          width="19"
                          height="19"
                          rx="5"
                          ry="5"
                        />
                        <circle cx="12" cy="12" r="4.2" />
                        <circle
                          cx="17.5"
                          cy="6.5"
                          r="1"
                          className="fill-current stroke-none"
                        />
                      </svg>
                    )}
                    {social.iconClass === "li" && (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <circle cx="4.98" cy="4.5" r="2.2" />
                        <path d="M9.2 8.5v12.5h3.8v-6.2c0-1.6.3-3.2 2.3-3.2 2 0 2 1.9 2 3.3v6.1h3.8v-6.9c0-3.3-.7-5.8-4.5-5.8-1.8 0-3 1-3.5 2h-.1V8.5H9.2zM3.1 8.5h3.8V21H3.1z" />
                      </svg>
                    )}
                    {social.iconClass === "x" && (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    )}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="w-full lg:max-w-[470px] flex flex-col gap-y-7 lg:gap-y-10">
            <div className="w-full">
              <Link
                href={"/contact"}
                className="flex justify-between pb-3 border-b"
              >
                <span className="text-white uppercase font-jost text-sm">
                  SUBSCRIBE OUR NEWSLETTER
                </span>
                <img
                  src={"/btn-arrow.svg"}
                  alt="arrow"
                  className={`invert-100`}
                />
              </Link>
            </div>
            <div className="grid grid-cols-[auto_auto_auto] justify-between font-jost">
              {RaghavaPagesList.map((page) => {
                return (
                  <Link
                    key={page.slug}
                    href={page.slug}
                    className={`capitalize py-2.5 lg:py-4 text-sm hover:text-secondary transition-colors`}
                  >
                    {page.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        {/* Bottom Row */}
        <div className="flex flex-wrap justify-between items-center gap-y-3 lg:grid lg:grid-cols-[1fr_auto_1fr] py-4 md:py-7.5 w-full border-t border-white/80 font-jost text-sm">
          <p>© 2026 RAGHAVA</p>
          <p className="lg:text-center">Made with ♥️ by : GTF Technologies</p>
          <div className="flex gap-2 items-center lg:justify-end">
            <Link href="/disclaimer" className="text-sm">
              Disclaimer
            </Link>
            |
            <Link href="/privacy-policy" className="text-sm">
              Privacy Policy
            </Link>
            |
            <Link href="/terms-and-conditions" className="text-sm">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
