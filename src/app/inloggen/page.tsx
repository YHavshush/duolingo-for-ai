import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Inloggen" };

export default function LoginPage() {
  // The form reads ?next= from the address.
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
}
