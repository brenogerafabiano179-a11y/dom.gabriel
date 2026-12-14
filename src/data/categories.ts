import type { Category } from "@/types/catalog";

export const categories: Category[] = [
  { id: "camisas", slug: "camisas", name: "Camisas", icon: "shirt", order: 1, active: true },
  { id: "regatas", slug: "regatas", name: "Regatas", icon: "tank", order: 2, active: true },
  { id: "polo", slug: "polo", name: "Polo", icon: "polo", order: 3, active: true },
  { id: "social", slug: "social", name: "Social", icon: "social", order: 4, active: true },
  { id: "bermudas", slug: "bermudas", name: "Bermudas", icon: "shorts", order: 5, active: true },
  { id: "calcados", slug: "calcados", name: "Calçados", icon: "sneaker", order: 6, active: true },
  { id: "chinelos", slug: "chinelos", name: "Chinelos", icon: "sandal", order: 7, active: true },
  { id: "inverno", slug: "inverno", name: "Inverno", icon: "winter", order: 8, active: true },
  { id: "acessorios", slug: "acessorios", name: "Acessórios", icon: "accessory", order: 9, active: true },
  { id: "cuecas-sungas", slug: "cuecas-sungas", name: "Cuecas e Sungas", icon: "underwear", order: 10, active: true },
  { id: "looks", slug: "looks", name: "Looks", icon: "looks", order: 11, active: true },
];
