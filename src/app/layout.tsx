import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import "../../globals-additions.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: {
    default: "Hiero",
    template: "Hiero | %s",
  },
  description:
    "Hiero is the first open-source distributed ledger technology (DLT) developed in a fully vendor-neutral way as a project of the Linux Foundation.",
  icons: {
    icon: "/images/favicon.ico",
    shortcut: "/images/Hiero-Favicon.svg",
    apple: "/images/Hiero-Favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ scrollPaddingTop: "90px" }}>
      <body
        className={`${spaceGrotesk.className} ${spaceGrotesk.variable} ${ibmPlexMono.variable} antialiased`}>
        {/* Fixed header lives outside document flow */}
        <Header />

        {/*
          90px top padding compensates for the fixed header.
          The HeroSection has its own generous vertical padding so this
          does not add double-spacing there.
        */}
        <main style={{ paddingTop: "90px" }}>{children}</main>

        <footer>
          <Footer />
        </footer>
      </body>
    </html>
  );
}
