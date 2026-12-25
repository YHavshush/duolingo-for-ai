import type { Metadata } from "next";
import { ReviewPlayer } from "@/components/ReviewPlayer";

export const metadata: Metadata = { title: "Herhaling" };

export default function ReviewPage() {
  return <ReviewPlayer />;
}
