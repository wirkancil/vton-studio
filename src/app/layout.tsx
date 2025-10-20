import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'),
  title: "VTON Studio - Virtual Try-On Platform",
  description: "Create stunning virtual try-ons with AI-powered technology. Upload your models and clothing items to generate realistic fashion visualizations.",
  keywords: "virtual try-on, fashion, AI, clothing, models, wardrobe, style",
  authors: [{ name: "VTON Studio" }],
  creator: "VTON Studio",
  publisher: "VTON Studio",
  robots: "index, follow",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
  manifest: '/manifest.json',
  openGraph: {
    title: "VTON Studio - Virtual Try-On Platform",
    description: "Create stunning virtual try-ons with AI-powered technology",
    type: "website",
    locale: "en_US",
    url: "https://vton-studio.vercel.app",
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'VTON Studio - Virtual Try-On Platform',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VTON Studio - Virtual Try-On Platform",
    description: "Create stunning virtual try-ons with AI-powered technology",
    images: ['/og.png'],
  },
  };

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
