import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const editorialSerif = Cormorant_Garamond({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bodySans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const codeMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#141210",
};
export const metadata: Metadata = {
  title: "Exotic Africa Clothing Design & Academy (EX-ACD) | Accra • London • Paris",
  description: "Bespoke West African Couture, Handwoven Bonwire Silk Kente, Accredited Fashion Academy & Ghana Artisan Collective.", icons: { icon: "/title-icon.png?v=4", shortcut: "/title-icon.png?v=4" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${editorialSerif.variable} ${bodySans.variable} ${codeMono.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-[#141210] text-[#F5EFE6] selection:bg-[#B47B2B] selection:text-white">
        {children}<SpeedInsights />
      </body>
    </html>
  );
}








