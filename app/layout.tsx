import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Investor Finder",
  description: "Real estate investor app with comps & metrics",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
