import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { Landing } from "./Landing";

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: ${brand.tagline}` },
  description: brand.description,
};

export default function KortPage() {
  return <Landing />;
}
