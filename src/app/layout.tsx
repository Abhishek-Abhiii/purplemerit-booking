import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creators.app — Login & Bookings",
  description: "Creator registration, onboarding, and 1:1 call booking management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

