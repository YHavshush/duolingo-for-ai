import type { Metadata } from "next";
import { Suspense } from "react";
import { StopReminderScreen } from "@/components/StopReminderScreen";

export const metadata: Metadata = { title: "Herinneringen" };

export default function StopReminderPage() {
  // The screen reads the mailed link's parameter from the address.
  return (
    <Suspense>
      <StopReminderScreen />
    </Suspense>
  );
}
