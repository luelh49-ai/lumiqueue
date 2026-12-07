import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LumiQueue | Queue & Dispatch",
  description: "LumiQueue driver queue and dispatch management",
  applicationName: "LumiQueue",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "LumiQueue", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.svg", apple: "/icons/icon-192.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10243a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
