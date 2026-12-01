"use client";

import { useState } from "react";
import Link from "next/link";

import { ADMIN_SECTION_REGISTRY } from "@/admin/config/adminConfig";
import {
  HiChevronRight,
  HiOutlineViewGrid,
  HiOutlineFolder,
  HiOutlineMail,
  HiOutlineOfficeBuilding,
  HiOutlineUserGroup,
  HiOutlineBriefcase,
  HiOutlineUserAdd,
} from "react-icons/hi";

type ChildItem = {
  title: string;
  href: string;
};

type MenuItem = {
  title: string;
  icon: React.ElementType;
  href?: string;
  children?: ChildItem[];
};

type SidebarProps = {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
};

const dashboardItems: MenuItem[] = [
  {
    title: "Dashboard",
    icon: HiOutlineViewGrid,
    href: "/admin/dashboard",
  },
];
const applicationItems: MenuItem[] = [
  {
    title: "Contact Us",
    icon: HiOutlineMail,
    href: "/admin/enquiries",
  },
  {
    title: "Membership",
    icon: HiOutlineUserGroup,
    href: "/admin/membership-list",
  },
  {
    title: "Leasing",
    icon: HiOutlineOfficeBuilding,
    href: "/admin/leasing",
  },
  {
    title: "Project Enquiry",
    icon: HiOutlineBriefcase,
    href: "/admin/project-enquiry",
  },
  {
    title: "Channel Partner",
    icon: HiOutlineUserAdd,
    href: "/admin/channel-partner",
  },
];

const configSidebarItems: MenuItem[] = Object.entries(ADMIN_SECTION_REGISTRY)
  .filter(([, config]) => !config.hideInSidebar)
  .map(([slug, config]) => ({
    title: config.title,
    icon: config.icon || HiOutlineFolder,
    href: `/admin/${slug}`,
  }));

const sidebarItems: MenuItem[] = [...dashboardItems, ...configSidebarItems];

type SidebarMenuProps = {
  item: MenuItem;
  index: number;
  collapsed: boolean;
  isOpen: boolean;
  toggleAccordion: (index: number) => void;
};

function SidebarMenuItem({
  item,
  index,
  collapsed,
  isOpen,
  toggleAccordion,
}: SidebarMenuProps) {
  const Icon = item.icon;

  return (
    <div>
      {item.children ? (
        <button
          onClick={() => toggleAccordion(index)}
          className={`group flex w-full items-center rounded-xl px-3 py-3 transition-all duration-300 hover:bg-gray-100 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon className="text-[22px] text-gray-500 group-hover:text-blue-600" />

            {!collapsed && (
              <span className="text-[16px] font-medium text-gray-700">
                {item.title}
              </span>
            )}
          </div>

          {!collapsed && (
            <div
              className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
            >
              <HiChevronRight className="text-gray-400" />
            </div>
          )}
        </button>
      ) : (
        <Link
          href={item.href || "#"}
          className={`group flex items-center rounded-xl px-3 py-3 transition-all duration-300 hover:bg-gray-100 ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <Icon className="text-[22px] text-gray-500 group-hover:text-blue-600" />

          {!collapsed && (
            <span className="text-[16px] font-medium text-gray-700">
              {item.title}
            </span>
          )}
        </Link>
      )}

      {/* Accordion */}
      {!collapsed && isOpen && item.children && (
        <div className="overflow-hidden">
          <div className="ml-10 mt-2 space-y-1 border-l border-gray-200 pl-4">
            {item.children.map((child) => (
              <Link
                key={child.title}
                href={child.href}
                className="block rounded-lg px-3 py-2 text-sm text-gray-500 transition-all hover:bg-blue-50 hover:text-blue-600"
              >
                {child.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                MAIN SIDEBAR                                */
/* -------------------------------------------------------------------------- */

export default function Sidebar({ collapsed }: SidebarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <aside
      className={`sticky top-0 flex h-screen flex-col border-r border-gray-200 bg-white shadow-sm transition-all duration-300 ${
        collapsed ? "w-[90px]" : "w-[280px]"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center border-b border-gray-100 ${
          collapsed ? "justify-center px-2" : "px-6"
        } py-5`}
      >
        {/* <Link href={"/admin/dashboard"}>
          <img
            src="/assets/images/logo.png"
            className={`transition-all duration-300 invert-100 ${
              collapsed ? "w-10" : "w-[30%]"
            }`}
            alt="logo"
          />
        </Link> */}
        <Link href={"/admin/dashboard"} className="flex w-full justify-center">
          <img
            src="/logo.svg"
            className={`transition-all duration-300 object-contain ${
              collapsed ? "w-10" : "w-[41.5%]"
            }`}
            alt="logo"
          />
        </Link>
      </div>

      {/* Scroll Area */}
      <div
        className="
          flex-1 overflow-y-auto px-4 py-5
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-gray-300
          [&::-webkit-scrollbar-thumb]:rounded-full
          hover:[&::-webkit-scrollbar-thumb]:bg-gray-400
        "
      >
        {/* Main Menu */}
        <div className="space-y-2">
          {sidebarItems.map((item, index) => (
            <SidebarMenuItem
              key={item.title}
              item={item}
              index={index}
              collapsed={collapsed}
              isOpen={openIndex === index}
              toggleAccordion={toggleAccordion}
            />
          ))}
        </div>

        {/* Queries */}
        <div className="mt-8">
          <h2 className="px-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Queries
          </h2>

          <div className="mt-3 space-y-1">
            {applicationItems.map((item, index) => (
              <SidebarMenuItem
                key={item.title}
                item={item}
                index={100 + index}
                collapsed={collapsed}
                isOpen={false}
                toggleAccordion={toggleAccordion}
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function giveInitialDAta() {
  const res = fetch("/api/seed-data", {
    method: "POST",
  }).then((res) => res.json());

  return res;
}
