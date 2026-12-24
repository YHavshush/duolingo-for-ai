import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { AccountProvider } from "@/components/AccountProvider";
import { DayCounter } from "@/components/DayCounter";
import { brand } from "@/config/brand";
import { themeScript } from "@/lib/prefs-script";
import "./globals.css";

const display = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: brand.name, template: `%s · ${brand.name}` },
  description: brand.description,
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1022" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      data-accent="blauw"
      className={`${display.variable} ${body.variable} h-full`}
      // The theme script sets data-theme before React loads.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AccountProvider>
          <DayCounter />
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col">{children}</div>
        </AccountProvider>
      </body>
    </html>
  );
}
