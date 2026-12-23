import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Account maken" };

export default function SignUpPage() {
  // The form reads ?next= from the address.
  return (
    <Suspense>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
