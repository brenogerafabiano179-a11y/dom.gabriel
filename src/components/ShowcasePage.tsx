"use client";

import { useEffect, useState } from "react";
import type { CatalogData, SectionId } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { setSettings } from "@/lib/runtime";
import { applyTheme } from "@/lib/theme";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Benefits } from "@/components/Benefits";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { Storefront } from "@/components/Storefront";
import { Promotions } from "@/components/Promotions";
import { SocialProof } from "@/components/SocialProof";
import { FinalCTA } from "@/components/FinalCTA";
import { InstagramBand } from "@/components/InstagramBand";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Reveal } from "@/components/Reveal";

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const activePromos = (d: CatalogData) => {
  const t = localToday();
  return d.promotions.filter((p) => p.active && !(p.startsAt && p.startsAt > t) && !(p.endsAt && p.endsAt < t));
};

export function ShowcasePage({ initial, initialCategory }: { initial: CatalogData; initialCategory?: string }) {
  const [data, setData] = useState<CatalogData>(initial);
  const [preview, setPreview] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const isPreview = new URLSearchParams(window.location.search).has("preview");
    setPreview(isPreview);
    let alive = true;
    const load = () =>
      repo
        .getPublic({ preview: isPreview })
        .then((d) => {
          if (!alive) return;
          setSettings(d.settings);
          applyTheme(d.settings.theme);
          setData(d);
          setVersion((v) => v + 1);
        })
        .catch(() => {});
    load();
    const off = repo.subscribe(load);
    return () => {
      alive = false;
      off();
    };
  }, []);

  setSettings(data.settings);
  const categories = data.categories.filter((c) => c.active).sort((a, b) => a.order - b.order);
  const activeCatIds = new Set(categories.map((c) => c.id));
  const products = data.products.filter((p) => p.active && activeCatIds.has(p.categoryId));
  const promos = activePromos(data);

  const render: Record<SectionId, React.ReactNode> = {
    hero: <Hero key="hero" />,
    benefits: <Benefits key="benefits" />,
    featured: <FeaturedProducts key="featured" products={products} categories={categories} />,
    catalog: <Storefront key="catalog" categories={categories} products={products} initialCategory={initialCategory} />,
    promotions: <Promotions key="promotions" promotions={promos} />,
    social: <SocialProof key="social" />,
    cta: <FinalCTA key="cta" />,
    instagram: <InstagramBand key="instagram" />,
  };

  return (
    <>
      {preview && (
        <div className="fixed inset-x-0 bottom-0 z-[70] bg-gold py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
          Pré-visualização · alterações ainda não publicadas
        </div>
      )}
      <Header />
      <main className={data.settings.sections.find((s) => s.id === "hero")?.enabled ? "" : "pt-16"}>
        {data.settings.sections.filter((s) => s.enabled).map((s) => render[s.id])}
      </main>
      <Footer categories={categories} />
      <WhatsAppButton />
      <Reveal key={version} />
    </>
  );
}
