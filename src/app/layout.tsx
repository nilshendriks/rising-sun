import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rising Sun",
  description: "A Japanese weather application",
};

export const viewport: Viewport = {
  // Lets the page use the full screen; safe-area insets keep content
  // clear of the notch, status bar and home indicator.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body id="sky">{children}</body>
    </html>
  );
}
