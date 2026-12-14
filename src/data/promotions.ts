import type { Promotion } from "@/types/catalog";

export const promotions: Promotion[] = [
  {
    id: "c1", slug: "combo-camisa-bermuda", name: "Combo Camisa + Bermuda", tagline: "Look completo",
    description: "Uma camisa e uma bermuda para sair pronto da loja.", price: 160,
    items: ["1 camisa", "1 bermuda"], image: "/images/products/bermuda-linho-bege.jpg",
    active: true, seasonal: true,
  },
  {
    id: "c2", slug: "combo-duas-bermudas", name: "Combo 2 Bermudas", tagline: "Duas bermudas",
    description: "Leve duas bermudas por um valor especial.", price: 195,
    items: ["2 bermudas"], image: "/images/products/bermuda-linho-azul.jpg",
    active: true, seasonal: true,
  },
];
