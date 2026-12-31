import type { Metadata } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Decals } from "@/components/Decals";
import { ScrollMechanism } from "@/components/ScrollMechanism";
import { HeroHandoffActuators } from "@/components/HeroHandoffActuators";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ZoomProvider } from "@/components/transition/ZoomProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Arav Patel - Aerospace Engineer",
  description:
    "Arav Patel's aerospace engineering portfolio: propulsion, structures, autonomous systems, and design-to-hardware execution.",
  metadataBase: new URL("https://arav-portfolio-smoky.vercel.app"),
  keywords: [
    "Arav Patel",
    "aerospace engineering",
    "Toronto Metropolitan University",
    "TMU",
    "spacecraft",
    "propulsion",
    "GNC",
    "portfolio",
  ],
  authors: [{ name: "Arav Patel" }],
  openGraph: {
    title: "Arav Patel - Aerospace Engineer",
    description:
      "Propulsion, structures, and autonomous systems carried from analysis and CAD through manufacturing and working hardware.",
    type: "website",
    siteName: "Arav Patel",
    url: "https://arav-portfolio-smoky.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arav Patel - Aerospace Engineer",
    description:
      "Propulsion, structures, and autonomous systems carried from analysis and CAD through manufacturing and working hardware.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen bg-bg text-fg antialiased">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Decals />
        <ScrollMechanism />
        <HeroHandoffActuators />
        <Nav />
        <ZoomProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </ZoomProvider>
      </body>
    </html>
  );
}
