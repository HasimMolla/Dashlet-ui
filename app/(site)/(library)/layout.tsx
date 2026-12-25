import { DocsNav } from "@/components/site/docs-nav";

/** The sidebar stays where it is and scrolls on its own. The page scrolls next to it. */
export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[96rem] lg:grid lg:grid-cols-[18.5rem_minmax(0,1fr)]">
      <DocsNav />
      <div className="relative min-w-0">
        <div className="bg-dots pointer-events-none absolute inset-x-0 top-0 h-72 [mask-image:linear-gradient(200deg,black,transparent_60%)] max-sm:hidden" />
        <div className="relative mx-auto max-w-[74rem] px-4 pt-8 pb-24 sm:px-10 sm:pt-10">
          {children}
        </div>
      </div>
    </div>
  );
}
