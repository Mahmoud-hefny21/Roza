import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/dm-sans/latin-400.css";
import "./globals.css";
import { site } from "../data/site-content";
export const metadata = {
  title: site.hero.title,
  description: site.hero.subtitle,
  openGraph: {
    type: "website",
    title: site.hero.title,
    description: site.hero.subtitle,
  },
  twitter: {
    card: "summary",
    title: site.hero.title,
    description: site.hero.subtitle,
  },
  robots: { index: false, follow: false },
};
export const viewport = { themeColor: "#4a1024" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
