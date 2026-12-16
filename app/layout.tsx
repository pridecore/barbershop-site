import type { Metadata, Viewport } from "next";
import { Unbounded, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "../components/SmoothScroll";
import Grain from "../components/Grain";
import Cursor from "../components/Cursor";
import Preloader from "../components/Preloader";
import Header from "../components/Header";

const display = Unbounded({ subsets: ["cyrillic", "latin"], variable: "--font-display", display: "swap" });
const body = Inter_Tight({ subsets: ["cyrillic", "latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["cyrillic", "latin"], variable: "--font-mono", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Blade Club — барбершоп у Києві",
  description: "Гостро. Чисто. Твоє. Барбершоп на Подолі: fade, класика, гоління небезпечною бритвою. Онлайн-запис за хвилину.",
  openGraph: { title: "Blade Club — Київ", description: "Гостро. Чисто. Твоє.", type: "website", locale: "uk_UA", siteName: "Blade Club" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0B0B0C", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${display.variable} ${body.variable} ${mono.variable} is-loading`}>
      <body>
        <noscript><style>{`html.is-loading{overflow:auto}#preloader{display:none}`}</style></noscript>
        <Preloader />
        <SmoothScroll />
        <Cursor />
        <Grain />
        <Header />
        <a href="#booking" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded focus:bg-lime focus:px-4 focus:py-2 focus:text-black">До запису</a>
        {children}
      </body>
    </html>
  );
}
