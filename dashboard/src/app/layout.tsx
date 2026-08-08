import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, Space_Mono, Caveat, Fraunces, Comfortaa } from "next/font/google";
import "./globals.css";
import Clouds from "@/components/clouds";
import Nav from "@/components/nav";
import Footer from "@/components/footer";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--display",
});

const body = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--body",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--mono",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--hand",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fraunces",
});

const comfortaa = Comfortaa({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--comfortaa",
});

export const metadata: Metadata = {
  title: "Bumblebee — Codeforces Contest Reminders",
  description: "Track Codeforces contests, ratings, and leaderboards",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} ${hand.variable} ${fraunces.variable} ${comfortaa.variable} min-h-screen flex flex-col`}
      >
        <div className="grain" />
        <Clouds />
        <Nav />
        <main className="flex-1 main-shell">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
