import type { Metadata } from "next";
import {
  DM_Sans,
  Figtree,
  Geist,
  Inter,
  Manrope,
  Urbanist,
} from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

export const metadata: Metadata = {
  title: "Creators.app — Login & Bookings",
  description:
    "Creator registration, onboarding, and 1:1 call booking management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${manrope.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
