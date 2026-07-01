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
    "Portfolio of Arav Patel - aerospace engineering @ Toronto Metropolitan University. Projects, experience, and competitions.",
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
      "Spacecraft systems, propulsion, and competitions - an aerospace engineering portfolio.",
    type: "website",
    siteName: "Arav Patel",
    url: "https://arav-portfolio-smoky.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arav Patel - Aerospace Engineer",
    description:
      "Spacecraft systems, propulsion, and competitions - an aerospace engineering portfolio.",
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
        <Decals />
        <ScrollMechanism />
        <HeroHandoffActuators />
        <Nav />
        <ZoomProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ZoomProvider>
      </body>
    </html>
  );
}
