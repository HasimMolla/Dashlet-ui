import Link from "next/link";
import { dashboards } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { Heading, Section } from "@/components/site/frame";
import { Gallery } from "@/components/site/industries/gallery";

export function Overview() {
  return (
    <Section className="border-t-0">
      <div className="pixels pointer-events-none absolute inset-x-0 top-0 h-80 [--fade-at:100%]" />
      <Heading
        as="h1"
        title="A dashboard for your industry"
        className="relative sm:pt-20 sm:pb-12"
        action={
          <Link href="/playground" className={buttonStyles({ variant: "secondary" })}>
            Build your own instead
          </Link>
        }
      >
        {dashboards.length} finished screens. Each one starts from what people in that job look at
        first. Pick the closest, change its colour and cards, and take the code.
      </Heading>
      <Gallery />
    </Section>
  );
}
