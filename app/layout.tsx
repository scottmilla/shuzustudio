import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Lutz Baar's anthroposophical faces; see app/fonts/README.md for terms.
// Antropos only exists as a heavy weight; Antropos-Light is thinned from it by scripts/lighten-font.py.
const antropos = localFont({ src: "./fonts/Antropos-Light.ttf", weight: "400", variable: "--font-antropos" });
const sophia = localFont({
  src: [
    { path: "./fonts/BaarSophia-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/BaarSophia-Italic.ttf", weight: "400", style: "italic" },
    { path: "./fonts/BaarSophia-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-sophia",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "Studio Shuzu", template: "%s · Studio Shuzu" },
  description:
    "Solid wood furniture crafted by hand. Combining Japanese joinery and hand tool methods with western, Anthroposophical design. Located on the eastern shore of Maryland.",
};

export const viewport: Viewport = { themeColor: "#0d0a20" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${antropos.variable} ${sophia.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
