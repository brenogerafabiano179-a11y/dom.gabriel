/**
 * Camada de acesso aos dados da vitrine.
 * Hoje lê os arquivos em /src/data. Na etapa do painel administrativo, só estas
 * funções passam a ler do banco — os componentes continuam iguais.
 */
import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { promotions } from "@/data/promotions";

export function getCategories() {
  return categories.filter((c) => c.active).sort((a, b) => a.order - b.order);
}

export function getProducts() {
  return products.filter((p) => p.active);
}

export function getActivePromotions(now = new Date()) {
  return promotions.filter((p) => {
    if (!p.active) return false;
    if (p.startsAt && new Date(p.startsAt) > now) return false;
    if (p.endsAt && new Date(p.endsAt) < now) return false;
    return true;
  });
}

import { defaultSettings } from "@/data/settings";
import type { CatalogData } from "@/types/catalog";

/** Dados iniciais (usados na renderização do servidor, para SEO e carregamento rápido). */
export function getSeed(): CatalogData {
  return { categories, products, promotions, settings: defaultSettings };
}
