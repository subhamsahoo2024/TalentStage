import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TalentStage — AI-Powered Freelance Marketplace",
  description:
    "The intelligent co-working ecosystem where creative professionals showcase work, communicate with clients, and lock down contracts powered by lightning-fast AI.",
  keywords: ["freelance", "marketplace", "AI", "portfolio", "hiring", "talent"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-zinc-950 text-zinc-50 antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
