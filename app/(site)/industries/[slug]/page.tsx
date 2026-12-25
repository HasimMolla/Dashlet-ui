import type { Metadata } from "next";
import { dashboards } from "@/config/catalog";
import { Detail } from "@/components/site/industries/detail";
import { questions } from "@/components/site/industries/questions";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return dashboards.find(d => d.slug === slug)!;
};

export const dynamicParams = false;
export const generateStaticParams = () => dashboards.map(d => ({ slug: d.slug }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const d = await find(props);
  return {
    title: `${d.title} dashboard`,
    description: `${d.about} ${questions[d.slug].join(" ")}`,
  };
}

export default async function Industry(props: Props) {
  return <Detail d={await find(props)} />;
}
