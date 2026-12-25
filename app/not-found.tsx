import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/dashlet/button";
import { Mascot } from "@/components/dashlet/mascot";
import { Section } from "@/components/site/frame";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteLayout>
      <Section
        className="border-t-0"
        innerClassName="bg-dots grid min-h-[70dvh] content-center justify-items-center px-4 py-24 text-center"
      >
        <Mascot className="w-20" />
        <h1 className="font-display mt-8 text-4xl font-medium tracking-[-0.035em] sm:text-5xl">
          This page is not here
        </h1>
        <p className="text-muted-foreground mt-4 max-w-[44ch] text-base text-pretty">
          The address may be old, or have a typing mistake. These two find most things.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <Link href="/components" className={buttonStyles()}>
            All components
          </Link>
          <Link href="/industries" className={buttonStyles({ variant: "secondary" })}>
            Industry screens
          </Link>
        </div>
      </Section>
    </SiteLayout>
  );
}
