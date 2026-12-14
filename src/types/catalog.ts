export type CategoryIconName =
  | "shirt"
  | "tank"
  | "polo"
  | "social"
  | "shorts"
  | "sneaker"
  | "sandal"
  | "winter"
  | "accessory"
  | "underwear"
  | "looks";

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: CategoryIconName;
  order: number;
  active: boolean;
  coverImage?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand?: string;
  categoryId: string;
  /** Preço normal. `null` = valor ainda não informado pela loja → "Consulte o valor". */
  price: number | null;
  /** Quando o produto tem faixa de preço (ex.: varia por estampa). */
  priceTo?: number | null;
  /** Preço promocional ("de / por"). */
  promotionalPrice?: number | null;
  /** Exceção: preço à vista já definido pela loja (não aplica o desconto automático). */
  cashPriceOverride?: number | null;
  images: string[];
  sizes: string[];
  colors?: string[];
  featured: boolean;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Promotion {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  image?: string;
  items: string[];
  productIds?: string[];
  active: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  seasonal?: boolean;
}

export type SectionId = "hero" | "benefits" | "featured" | "catalog" | "promotions" | "social" | "cta" | "instagram";

export interface StoreSettings {
  identity: {
    name: string;
    slogan: string;
    logo: string;
    whatsappNumber: string;
    instagramUrl: string;
    instagramHandle: string;
    location: string;
    about: string;
  };
  theme: {
    accent: string; // dourado
    background: string; // preto
  };
  hero: {
    title: string;
    highlight: string;
    subtitle: string;
    image: string;
    secondaryImage: string;
    tertiaryImage: string;
  };
  sections: { id: SectionId; enabled: boolean }[];
  payment: {
    cashDiscountPercent: number;
    maxInstallments: number;
    text: string;
  };
}

export type Role = "admin" | "editor";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  passwordHash: string;
  salt: string;
  createdAt: string;
  lastLoginAt?: string | null;
}

export type PublicUser = Omit<AdminUser, "passwordHash" | "salt">;

export interface ActivityLog {
  id: string;
  at: string;
  userId: string;
  userName: string;
  action: string;
  entity: "produto" | "categoria" | "promoção" | "vitrine" | "usuário" | "sessão";
  entityName: string;
}

export interface CatalogData {
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  settings: StoreSettings;
}
