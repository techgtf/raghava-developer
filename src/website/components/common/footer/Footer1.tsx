"use client";
import Image from "next/image";
import Link from "next/link";
import useSocialMediaLinks from "@/website/hooks/useSocialMediaLinks";
import Button from "../Button";
import { MailOpen, MapPin, Phone } from "lucide-react";

export const RaghavaPagesList = [
  {
    name: "Home",
    slug: "/",
  },
  {
    name: "projects",
    slug: "/projects",
  },
  {
    name: "partners",
    slug: "/partners",
  },
  {
    name: "About us",
    slug: "/about",
  },
  {
    name: "gallery",
    slug: "/gallery",
  },
  {
    name: "awards",
    slug: "/awards",
  },
  {
    name: "career",
    slug: "/career",
  },
  {
    name: "Media Center",
    slug: "/media-center",
  },
  {
    name: "Contact Us",
    slug: "/contact",
  },
  {
    name: "csr",
    slug: "/csr",
  },
  {
    name: "faq",
    slug: "/faq",
  },
  {
    name: "Blogs",
    slug: "/blogs",
  },
];

export default function Footer() {
  const socialLinks = useSocialMediaLinks();

  return (
    <footer className="bg-primary relative text-white pt-16 min-h-screen">
      <div className="relative z-1 lg:px-0 px-2">
        <div className="app-container relative">
          <div className="hidden lg:block absolute h-full w-px bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#FFFFFF_50%,rgba(255,255,255,0)_100%)] opacity-80 left-[27%] top-0 pointer-events-none" />
          <div className="hidden lg:block absolute h-full w-px bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#FFFFFF_50%,rgba(255,255,255,0)_100%)] opacity-80 right-[30%] top-0 pointer-events-none" />
          {/* Top Row */}
          <div className="lg:flex justify-between items-center w-full">
            <Link
              href="/"
              className="order-1 lg:order-2 lg:w-[40%] flex justify-center"
            >
              <Image
                src={"/logo.svg"}
                alt="footer logo"
                width={115}
                height={70}
              />
            </Link>

            <div className="socialIcons order-2 lg:order-1 flex lg:justify-start justify-center gap-8 lg:w-[23%] lg:py-0 py-12">
              {socialLinks.map((social) => (
                <Link
                  key={social.slug}
                  href={social.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className={`bg-icon border border-white/60 hover:border-white rounded-full transition-all duration-300 ease-out hover:bg-white/15 hover:scale-105 hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(255,255,255,0.25)] active:scale-95 ${social.iconClass}`}
                />
              ))}
            </div>

            <div className="order-3 w-full lg:w-[23%] flex lg:justify-end justify-center">
              <Button
                label="SUBSCRIBE TO OUR NEWSLETTER"
                textColor="text-white letter-spacing-wide"
                href="/contact"
                showUnderline
              />
            </div>
          </div>
          {/* Center Row */}
          <div className="lg:flex justify-between items-center pt-14 lg:pt-20 pb-10">
            {/* Pages Links */}
            <div className="grid grid-cols-3 order-1 lg:order-2 items-center lg:w-[40%] pb-10 lg:pb-0">
              {RaghavaPagesList.map((page, idx) => {
                const alignClass =
                  idx % 3 === 0
                    ? "text-left lg:text-center"
                    : idx % 3 === 1
                      ? "text-center"
                      : "text-right lg:text-center";

                return (
                  <Link
                    key={page.slug}
                    href={page.slug}
                    className={`capitalize py-4 ${alignClass}`}
                  >
                    {page.name}
                  </Link>
                );
              })}
            </div>
            <div className="lg:order-1 order-2 space-y-5 w-full lg:w-[24%]">
              <Link
                href={"tel:+9191919191911"}
                className="flex items-center gap-4 "
              >
                <Phone className="text-secondary" />
                +91 91919191911
              </Link>
              <Link
                href={"mailto:[EMAIL_ADDRESS]"}
                className="flex items-center gap-4 "
              >
                <MailOpen className="text-secondary" />
                enquiry@raghava.in
              </Link>
            </div>
            <div className="order-3 w-full lg:w-[24%] pt-5 lg:pt-0">
              <p className="flex gap-4 ">
                <span className="inline-block w-10 mt-1">
                  {" "}
                  <MapPin className="text-secondary" />
                </span>
                My Scape Road Opposite Medicover Hospital, Financial District,
                Hyderabad – 500032
              </p>
            </div>
          </div>
          {/* Bottom Row */}
          <div className="lg:flex justify-between items-center pb-10">
            <p>© 2026 RAGHAVA</p>
            <div className="flex gap-4 lg:pt-0 pt-2">
              <Link href="/privacy-policy" className="">
                Privacy Policy
              </Link>
              |
              <Link href="/terms-and-conditions" className="">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="">
        <Image
          src={"/common/footer-bg.webp"}
          alt="footerbg"
          width={1400}
          height={500}
          className="w-full lg:h-[400px] object-cover"
        />
      </div>
    </footer>
  );
}
