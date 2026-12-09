import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Script from "next/script";
import { CartProvider } from "@/context/CartContext";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

// Self-hosted, non-render-blocking font (replaces the Google Fonts <link> stylesheet)
const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "VALNQIX | B2B IT Hardware, Suppliers & Marketplace Directory",
  description: "Connect directly with verified IT hardware manufacturers, wholesalers, and distributors across India. Post buy requirements, request lowest quotations, and source IT equipment directly from suppliers.",
  alternates: {
    canonical: SITE_URL,
  },
  // Google Search Console ownership verification (rendered as <meta name="google-site-verification">)
  verification: {
    google: "8c-Yw1zbOsp2AsYWdXpdQ5_4cBXZu5vCAk7QDjQQPzA",
  },
  icons: {
    icon: "/images/logo.png",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* Google Analytics 4: this small setup queues the page view right away; the large
            gtag.js library itself is loaded later by <GoogleAnalytics /> to keep page load fast */}
        <GoogleAnalytics />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-M9BS40H8MK');`}
        </Script>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}


