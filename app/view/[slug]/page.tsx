import type { Metadata } from "next";
import { dashboards } from "@/config/catalog";
import { Dressed } from "@/components/site/industries/dress";
import { designOf } from "@/components/site/industries/design";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => dashboards.map(d => ({ slug: d.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${dashboards.find(d => d.slug === slug)!.title} dashboard`,
    robots: { index: false },
  };
}

export default async function View({ params }: Props) {
  const { slug } = await params;
  return <Dressed slug={slug} design={designOf(slug)} className="min-h-dvh *:min-h-dvh" />;
}
