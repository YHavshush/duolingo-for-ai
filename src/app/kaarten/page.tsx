import type { Metadata } from "next";
import { KeepCardsScreen } from "@/components/KeepCardsScreen";

export const metadata: Metadata = { title: "Mijn kaarten" };

export default function CardsPage() {
  return <KeepCardsScreen />;
}
