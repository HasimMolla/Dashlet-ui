import type { Metadata } from "next";
import { components, titleOf, type ComponentName } from "@/config/catalog";
import { aboutOf } from "@/lib/registry";
import { PartPage } from "@/components/site/docs/part";

type Props = { params: Promise<{ slug: ComponentName }> };

export const dynamicParams = false;
export const generateStaticParams = () => components.map(slug => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: titleOf(slug), description: aboutOf(slug).replaceAll("`", "") };
}

export default async function Page({ params }: Props) {
  return <PartPage slug={(await params).slug} />;
}
