import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Figtree,
  Funnel_Display,
  Funnel_Sans,
  Geist,
  Geist_Mono,
  Hanken_Grotesk,
  Instrument_Sans,
  Instrument_Serif,
  Onest,
} from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";
import "./site.css";

/* Only the default pair loads up front. The browser fetches the others when someone picks them. */
const funnelSans = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" });
const funnelDisplay = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  preload: false,
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", preload: false });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", preload: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", preload: false });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  preload: false,
});
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  preload: false,
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  preload: false,
});
const fonts = [
  funnelSans,
  funnelDisplay,
  geistMono,
  geist,
  onest,
  figtree,
  hanken,
  bricolage,
  instrument,
  serif,
];

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: ${site.tagline.replace(/\.$/, "").toLowerCase()}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

/** Runs before the first paint, so nobody sees a flash of the wrong colours. */
const start = `(()=>{try{var h=document.documentElement,l=localStorage,t=l.theme;h.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches);["color","font","cards","corner"].forEach(k=>{if(l[k])h.dataset[k]=l[k]})}catch{}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={fonts.map(f => f.variable).join(" ")}
      data-scroll-behavior="smooth"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: start }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
