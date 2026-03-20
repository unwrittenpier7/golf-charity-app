import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Golf Charity Subscription Platform",
  description: "A modern charity-led golf subscription experience."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
