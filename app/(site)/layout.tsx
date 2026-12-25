import { Foot } from "@/components/site/foot";
import { Header } from "@/components/site/header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="bg-card shadow-float fixed top-2 left-2 z-50 -translate-y-20 rounded-md px-3 py-2 text-[13px] focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Foot />
    </>
  );
}
