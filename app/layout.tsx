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

// Link previews need a full address. Vercel provides the production domain at build time, and that
// follows a custom domain if one is added; SITE_URL overrides it.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
