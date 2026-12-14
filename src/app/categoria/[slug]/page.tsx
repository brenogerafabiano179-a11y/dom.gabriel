import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getSeed } from "@/lib/catalog";
import { storeConfig } from "@/config/store";
import { ShowcasePage } from "@/components/ShowcasePage";

export function generateStaticParams() {
  return getCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) return {};
  return {
    title: `${cat.name} | ${storeConfig.fullName}`,
    description: `${cat.name} masculinas na vitrine da ${storeConfig.name}, em ${storeConfig.city}. Escolha e fale direto pelo WhatsApp.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) notFound();
  return <ShowcasePage initial={getSeed()} initialCategory={cat.id} />;
}
