"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Category, Product } from "@/types/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductModal } from "@/components/ProductModal";
import { CrownIcon } from "@/components/icons";

export function FeaturedProducts({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [open, setOpen] = useState<Product | null>(null);
  const featured = products.filter((p) => p.featured).slice(0, 12);
  if (featured.length === 0) return null;
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  const scroll = (dir: number) => {
    const el = document.getElementById("featured-track");
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section id="destaques" className="pt-14 sm:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4" data-reveal>
          <div>
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.4em] text-gold">
              <CrownIcon className="h-3 w-5" /> Escolhas da casa
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">Em destaque</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button type="button" aria-label="Anteriores" onClick={() => scroll(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted hover:border-gold/60 hover:text-gold-light">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Próximos" onClick={() => scroll(1)} className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted hover:border-gold/60 hover:text-gold-light">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      <div id="featured-track" className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-5 sm:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
        {featured.map((p, i) => (
          <div key={p.id} className="w-[46vw] max-w-[280px] shrink-0 snap-start sm:w-[260px]">
            <ProductCard product={p} index={i} categoryName={catName(p.categoryId)} onOpen={setOpen} />
          </div>
        ))}
      </div>
      {open && <ProductModal product={open} categoryName={catName(open.categoryId)} onClose={() => setOpen(null)} />}
    </section>
  );
}
