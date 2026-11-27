import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UK Personal Assistant",
  description: "A personal assistant with UK legal information support.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
