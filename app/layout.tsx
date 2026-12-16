import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Space_Mono, Turret_Road } from "next/font/google";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Scene3D from "@/components/scene-3d";
import { GridOverlay } from "@/components/ui";
import "./globals.css";

const turret = Turret_Road({
  variable: "--font-turret",
  weight: ["500", "700", "800"],
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = configuredSiteUrl
  ? configuredSiteUrl.startsWith("http")
    ? configuredSiteUrl
    : `https://${configuredSiteUrl}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "cryptocoders · Grupo de estudio Blockchain & Web3",
    template: "%s · cryptocoders",
  },
  description:
    "Crypto Coders es un grupo de estudio de La Paz, Bolivia, enfocado en el desarrollo Blockchain y Web3: bootcamps, buildathons, investigación y comunidad.",
  openGraph: {
    title: "cryptocoders · Grupo de estudio Blockchain & Web3",
    description:
      "Crypto Coders es un grupo de estudio de La Paz, Bolivia, enfocado en el desarrollo Blockchain y Web3: bootcamps, buildathons, investigación y comunidad.",
    url: "/",
    siteName: "cryptocoders",
    locale: "es_BO",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "cryptocoders · Blockchain & Web3" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "cryptocoders · Grupo de estudio Blockchain & Web3",
    description: "Aprende, construye y despliega con la comunidad Blockchain & Web3 de La Paz, Bolivia.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${turret.variable} ${inter.variable} ${spaceMono.variable} antialiased`}>
      <body className="min-h-svh">
        <GridOverlay />
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
        <Suspense
          fallback={
            <div
              aria-hidden
              className="fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b border-ink/10 bg-paper/80 backdrop-blur-md"
            />
          }
        >
          <SiteHeader />
        </Suspense>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
