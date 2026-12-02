import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maketrail",
  description: "Discover and evaluate reusable software modules.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
