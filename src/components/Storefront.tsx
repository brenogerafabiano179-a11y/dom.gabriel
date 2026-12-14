"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, SlidersHorizontal, X, Link2, Check } from "lucide-react";
import type { Category, Product } from "@/types/catalog";
import { getPriceInfo } from "@/lib/pricing";
import { whatsappLink } from "@/lib/whatsapp";
import { CategoryIcon, CrownIcon } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductModal } from "@/components/ProductModal";

type Sort = "featured" | "price-asc" | "price-desc";
const ALL = "todos";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Storefront({
  categories,
  products,
  initialCategory = ALL,
}: {
  categories: Category[];
  products: Product[];
  initialCategory?: string;
}) {
  const [active, setActive] = useState<string>(initialCategory);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState<string>("");
  const [onlySale, setOnlySale] = useState(false);
  const [sort, setSort] = useState<Sort>("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [open, setOpen] = useState<Product | null>(null);
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const catBySlug = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories]);
  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand).filter(Boolean) as string[])).sort(),
    [products],
  );
  const countByCat = useMemo(() => {
    const m: Record<string, number> = {};
    products.forEach((p) => (m[p.categoryId] = (m[p.categoryId] ?? 0) + 1));
    return m;
  }, [products]);

  /* ── Sincronização com a URL: /#bermudas e ?produto=slug ── */
  const scrollToCatalog = useCallback(() => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(window.location.hash.replace("#", ""));
      if (h && catBySlug[h]) {
        setActive(catBySlug[h].id);
        requestAnimationFrame(() => setTimeout(scrollToCatalog, 60));
      } else if (h === "colecao") {
        setActive(ALL);
      }
    };
    fromHash();
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("produto");
    if (slug) {
      const p = products.find((x) => x.slug === slug);
      if (p) setOpen(p);
    }
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [catBySlug, products, scrollToCatalog]);

  // centraliza a categoria ativa na barra horizontal
  useEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (nav && el) {
      nav.scrollTo({ left: el.offsetLeft - nav.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
    }
  }, [active]);

  const selectCategory = (id: string) => {
    setActive(id);
    const slug = id === ALL ? "colecao" : catById[id]?.slug;
    if (slug) history.replaceState(null, "", `${window.location.pathname}#${slug}`);
  };

  const openProduct = (p: Product) => {
    setOpen(p);
    const url = new URL(window.location.href);
    url.searchParams.set("produto", p.slug);
    history.replaceState(null, "", url);
  };
  const closeProduct = useCallback(() => {
    setOpen(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("produto");
    history.replaceState(null, "", url);
  }, []);

  /* ── Filtragem ── */
  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    let list = products.filter((p) => {
      if (active !== ALL && p.categoryId !== active) return false;
      if (brand && p.brand !== brand) return false;
      if (onlySale && !getPriceInfo(p).onSale) return false;
      if (q) {
        const hay = normalize(`${p.name} ${p.brand ?? ""} ${catById[p.categoryId]?.name ?? ""}`);
        if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const price = (p: Product) => getPriceInfo(p).applicable;
    list = [...list].sort((a, b) => {
      if (sort === "featured") return Number(b.featured) - Number(a.featured);
      const pa = price(a), pb = price(b);
      if (pa == null && pb == null) return 0;
      if (pa == null) return 1;
      if (pb == null) return -1;
      return sort === "price-asc" ? pa - pb : pb - pa;
    });
    return list;
  }, [products, active, brand, onlySale, query, sort, catById]);

  const filtersActive = Boolean(brand || onlySale || sort !== "featured");
  const activeCat = active === ALL ? null : catById[active];

  const copyCategoryLink = async () => {
    const slug = activeCat ? activeCat.slug : "colecao";
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <section id="colecao" ref={sectionRef} className="relative scroll-mt-16 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center" data-reveal>
          <CrownIcon className="h-4 w-7 text-gold" />
          <p className="mt-3 text-[11px] uppercase tracking-[0.4em] text-gold">Nossa vitrine</p>
          <h2 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">A coleção Dom Gabriel</h2>
          <div className="gold-hairline mt-5 w-32" />
        </div>
      </div>

      {/* ── Categorias ── */}
      <div className="sticky top-16 z-30 mt-8 border-y border-line/60 bg-ink/90 backdrop-blur-xl sm:top-[72px]">
        <div ref={navRef} className="no-scrollbar mx-auto flex max-w-7xl gap-4 overflow-x-auto px-4 py-4 sm:gap-6 sm:px-6 lg:justify-center">
          {[{ id: ALL, slug: "colecao", name: "Todos", icon: "looks" as const }, ...categories].map((c) => {
            const on = active === c.id;
            const count = c.id === ALL ? products.length : countByCat[c.id] ?? 0;
            return (
              <a
                key={c.id}
                href={`#${c.slug}`}
                data-cat={c.id}
                onClick={(e) => {
                  e.preventDefault();
                  selectCategory(c.id);
                }}
                className="group flex w-[68px] shrink-0 flex-col items-center gap-2 text-center"
                aria-current={on ? "true" : undefined}
              >
                <span
                  className={`relative grid h-[60px] w-[60px] place-items-center rounded-full transition duration-300 ${
                    on ? "bg-gold-gradient p-[2px]" : "bg-line p-[1.5px] group-hover:bg-gold/60"
                  }`}
                >
                  <span className={`grid h-full w-full place-items-center rounded-full ${on ? "bg-ink" : "bg-ink-2"}`}>
                    {c.id === ALL ? (
                      <CrownIcon className={`h-4 w-7 ${on ? "text-gold-light" : "text-gold/70"}`} />
                    ) : (
                      <CategoryIcon name={c.icon} className={`h-7 w-7 transition ${on ? "text-gold-light" : "text-gold/70 group-hover:text-gold"}`} />
                    )}
                  </span>
                  {count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full border border-ink bg-card px-1 text-[9px] font-bold text-gold-light">
                      {count}
                    </span>
                  )}
                </span>
                <span className={`text-[10.5px] font-semibold uppercase leading-tight tracking-wide ${on ? "text-gold-light" : "text-muted"}`}>
                  {c.name}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* ── Busca e filtros ── */}
        <div className="mt-6 flex gap-2">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar camisa, bermuda, marca…"
              className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-10 text-[15px] text-text outline-none transition placeholder:text-muted/70 focus:border-gold/70"
              aria-label="Buscar produtos"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Limpar busca" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-text">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-label="Filtros"
            className={`relative flex h-12 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition ${
              showFilters || filtersActive ? "border-gold/70 text-gold-light" : "border-line text-muted hover:border-gold/50"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filtros</span>
            {filtersActive && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold" />}
          </button>
        </div>

        {showFilters && (
          <div className="animate-rise mt-3 grid gap-3 rounded-xl border border-line bg-ink-2 p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
            <label className="text-[11px] uppercase tracking-widest text-muted">
              Marca
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-line bg-card px-3 text-sm normal-case tracking-normal text-text outline-none focus:border-gold/70"
              >
                <option value="">Todas as marcas</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>
            <label className="text-[11px] uppercase tracking-widest text-muted">
              Ordenar por
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="mt-1.5 h-11 w-full rounded-lg border border-line bg-card px-3 text-sm normal-case tracking-normal text-text outline-none focus:border-gold/70"
              >
                <option value="featured">Destaques</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => setOnlySale((v) => !v)}
              aria-pressed={onlySale}
              className={`h-11 rounded-lg border px-4 text-sm font-semibold transition ${
                onlySale ? "border-gold bg-gold text-ink" : "border-line text-text hover:border-gold/60"
              }`}
            >
              Em promoção
            </button>
            <button
              type="button"
              onClick={() => { setBrand(""); setOnlySale(false); setSort("featured"); setQuery(""); }}
              className="h-11 rounded-lg px-4 text-sm text-muted underline-offset-4 hover:text-text hover:underline"
            >
              Limpar
            </button>
          </div>
        )}

        {/* ── Cabeçalho da lista ── */}
        <div className="mt-7 flex items-end justify-between gap-4">
          <div>
            <h3 className="font-serif text-[1.9rem] font-medium leading-none">{activeCat ? activeCat.name : "Todos os produtos"}</h3>
            <p className="mt-2 text-xs text-muted">
              {filtered.length} {filtered.length === 1 ? "peça" : "peças"}
              {query && ` para “${query}”`}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCategoryLink}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted transition hover:border-gold/60 hover:text-gold-light"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Link2 className="h-3.5 w-3.5" />}
            {copied ? "Link copiado" : "Copiar link"}
          </button>
        </div>

        {/* ── Grade ── */}
        {filtered.length > 0 ? (
          <div key={`${active}-${brand}-${onlySale}-${sort}`} className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} categoryName={catById[p.categoryId]?.name ?? ""} onOpen={openProduct} />
            ))}
          </div>
        ) : (
          <EmptyState
            isCategoryEmpty={!!activeCat && !(countByCat[active] > 0)}
            categoryName={activeCat?.name}
            onReset={() => { setQuery(""); setBrand(""); setOnlySale(false); }}
          />
        )}
      </div>

      {open && (
        <ProductModal product={open} categoryName={catById[open.categoryId]?.name ?? ""} onClose={closeProduct} />
      )}
    </section>
  );
}

function EmptyState({ isCategoryEmpty, categoryName, onReset }: { isCategoryEmpty: boolean; categoryName?: string; onReset: () => void }) {
  return (
    <div className="animate-rise mt-6 flex flex-col items-center rounded-2xl border border-dashed border-gold/25 bg-[radial-gradient(ellipse_at_top,#17140c,transparent_70%)] px-6 py-14 text-center">
      <CrownIcon className="h-6 w-10 text-gold/80" />
      {isCategoryEmpty ? (
        <>
          <p className="mt-4 font-serif text-2xl">Estamos preparando novidades para esta categoria.</p>
          <p className="mt-2 max-w-sm text-sm text-muted">Enquanto isso, fale com a equipe e veja o que chegou na loja.</p>
          <a
            href={whatsappLink({ type: "category", categoryName: categoryName ?? "" })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-6 flex h-11 items-center rounded-full px-6 text-[12px] font-bold uppercase tracking-[0.16em]"
          >
            Ver novidades no WhatsApp
          </a>
        </>
      ) : (
        <>
          <p className="mt-4 font-serif text-2xl">Nenhuma peça encontrada.</p>
          <p className="mt-2 text-sm text-muted">Tente outra busca ou limpe os filtros.</p>
          <button type="button" onClick={onReset} className="mt-5 rounded-full border border-gold/50 px-6 py-2.5 text-[12px] font-semibold uppercase tracking-widest text-gold-light hover:bg-gold/5">
            Limpar busca
          </button>
        </>
      )}
    </div>
  );
}
