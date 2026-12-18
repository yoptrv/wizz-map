import type { Metadata, Viewport } from "next";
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
  title: "WizzMaps",
  description: "Pendamping kunjungan lapangan WizzMaps",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: { url: "/assets/icon.webp", type: "image/webp", sizes: "384x384" },
    apple: [
      { url: "/assets/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
      { url: "/assets/icon.webp", type: "image/webp", sizes: "384x384" },
    ],
  },
  appleWebApp: { capable: true, title: "WizzMaps", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#006ba6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
