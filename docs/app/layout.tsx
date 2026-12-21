import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { readAwesome } from "@/lib/readme";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { title, description } = readAwesome();
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: { title, description, url: "/", siteName: title, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        {children}
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "3162385c17e3411a89685ba7dc4b98e3"}'
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
