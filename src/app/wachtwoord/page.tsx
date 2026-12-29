import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordScreen } from "@/components/PasswordScreen";

export const metadata: Metadata = { title: "Wachtwoord" };

export default function PasswordPage() {
  // The screen reads the mailed link's parameters from the address.
  return (
    <Suspense>
      <PasswordScreen />
    </Suspense>
  );
}
