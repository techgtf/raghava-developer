import PageNotFound from "@/website/components/common/PageNotFound";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 - Page Not Found | Raghava",
  description: "The page you are looking for cannot be found.",
};

export default function NotFound() {
  return <PageNotFound />;
}
