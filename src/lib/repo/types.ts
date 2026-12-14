import type {
  ActivityLog, CatalogData, Category, Product, Promotion, PublicUser, Role, StoreSettings,
} from "@/types/catalog";

export interface AdminSnapshot extends CatalogData {
  draft: StoreSettings | null;
  publishedAt: string | null;
  users: PublicUser[];
  logs: ActivityLog[];
}

export interface UserInput {
  id?: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  password?: string;
}

/**
 * Contrato da camada de dados. A versão de demonstração grava no navegador (IndexedDB);
 * a versão de produção implementa o mesmo contrato sobre o Supabase (ver /supabase/schema.sql).
 */
export interface Repository {
  readonly mode: "demo" | "supabase";
  getPublic(opts?: { preview?: boolean }): Promise<CatalogData>;
  subscribe(cb: () => void): () => void;

  // autenticação
  needsSetup(): Promise<boolean>;
  setupFirstAdmin(input: { name: string; email: string; password: string }): Promise<PublicUser>;
  login(email: string, password: string): Promise<PublicUser>;
  logout(): Promise<void>;
  currentUser(): Promise<PublicUser | null>;
  requestPasswordReset(email: string): Promise<string>;

  // administração
  getAdmin(): Promise<AdminSnapshot>;
  saveProduct(p: Product): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  duplicateProduct(id: string): Promise<Product>;
  saveCategory(c: Category): Promise<Category>;
  deleteCategory(id: string, transferTo: string | null): Promise<void>;
  moveCategory(id: string, direction: -1 | 1): Promise<void>;
  savePromotion(p: Promotion): Promise<Promotion>;
  deletePromotion(id: string): Promise<void>;
  saveDraft(s: StoreSettings): Promise<void>;
  publishDraft(): Promise<void>;
  discardDraft(): Promise<void>;
  saveUser(u: UserInput): Promise<PublicUser>;
  resetDemo(): Promise<void>;
}

export class PermissionError extends Error {
  constructor(msg = "Você não tem permissão para esta ação.") {
    super(msg);
  }
}
