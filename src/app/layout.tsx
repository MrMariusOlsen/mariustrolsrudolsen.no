import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StickerFilter } from "@/components/StickerFilter";
import { SiteNav } from "@/components/SiteNav";
import { HeroTuner } from "@/components/HeroTuner";

// Inter = fallback-sans fra house-style (Geist Sans når vi legger til geist-pakken).
// Variabel-navn ender på "-family" fordi @theme bygger den sammensatte fontstack-en
// med fallbacks på toppen av denne.
const inter = Inter({
  variable: "--font-sans-family",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-family",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://mariustrolsrudolsen.no"
  ),
  title: "Marius Trolsrud Olsen",
  description:
    "Gründer @ FringeNode. Bygger systemer som funker — tech, AI, invest.",
  openGraph: {
    title: "Marius Trolsrud Olsen",
    description:
      "Gründer @ FringeNode. Bygger systemer som funker — tech, AI, invest.",
    type: "website",
    locale: "nb_NO",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="nb"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="bg-surface text-default flex min-h-full flex-col">
        <StickerFilter />
        <SiteNav />
        {children}
        {process.env.NODE_ENV === "development" && <HeroTuner />}
      </body>
    </html>
  );
}
