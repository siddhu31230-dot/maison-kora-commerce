import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import { BRAND_CONFIG } from "@/config/brand";
import { StoreProvider } from "@/lib/store-context";
import { CartDrawer } from "@/components/CartDrawer";
import { DesktopCursor } from "@/components/DesktopCursor";
import { Footer } from "@/components/Footer";
import { MotionWrapper } from "@/components/MotionWrapper";
import { Navbar } from "@/components/Navbar";
import { ToastContainer } from "@/components/ToastContainer";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F4EE",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3005"),
  title: {
    default: `${BRAND_CONFIG.name} — Luxury Contemporary Streetwear`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: BRAND_CONFIG.description,
  openGraph: {
    title: BRAND_CONFIG.name,
    description: BRAND_CONFIG.description,
    type: "website",
    locale: "en_IN",
    siteName: BRAND_CONFIG.name,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[#F7F4EE] text-[#111111] antialiased">
        <MotionWrapper>
          <StoreProvider>
            <DesktopCursor />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <ToastContainer />
          </StoreProvider>
        </MotionWrapper>
      </body>
    </html>
  );
}
