"use client";

import type {
  ActivityLog, AdminUser, CatalogData, Category, Product, Promotion, PublicUser, StoreSettings,
} from "@/types/catalog";
import { categories as seedCategories } from "@/data/categories";
import { products as seedProducts } from "@/data/products";
import { promotions as seedPromotions } from "@/data/promotions";
import { defaultSettings } from "@/data/settings";
import { idbGet, idbSet } from "./idb";
import { hashPassword, randomId } from "./crypto";
import { PermissionError, type AdminSnapshot, type Repository, type UserInput } from "./types";

/**
 * MODO DEMONSTRAÇÃO
 * Os dados ficam no IndexedDB deste navegador. Serve para apresentar o painel ao cliente
 * sem banco contratado. Não é seguro para produção: aqui a checagem de permissão roda no
 * próprio navegador. Em produção, use o adaptador Supabase (RLS no banco).
 */

interface DemoDB {
  version: 1;
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  settings: StoreSettings;
  draft: StoreSettings | null;
  publishedAt: string | null;
  users: AdminUser[];
  logs: ActivityLog[];
}

const KEY = "db-v1";
const SESSION_KEY = "dg-admin-session";
const SESSION_HOURS = 12;
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

const seed = (): DemoDB => ({
  version: 1,
  categories: clone(seedCategories),
  products: clone(seedProducts),
  promotions: clone(seedPromotions),
  settings: clone(defaultSettings),
  draft: null,
  publishedAt: null,
  users: [],
  logs: [],
});

const strip = ({ passwordHash: _h, salt: _s, ...u }: AdminUser): PublicUser => {
  void _h;
  void _s;
  return u;
};

let cache: DemoDB | null = null;
const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("dom-gabriel") : null;
const listeners = new Set<() => void>();
channel?.addEventListener("message", () => {
  cache = null;
  listeners.forEach((l) => l());
});

async function load(): Promise<DemoDB> {
  if (cache) return cache;
  const stored = await idbGet<DemoDB>(KEY);
  cache = stored && stored.version === 1 ? stored : seed();
  // garante seções novas que venham em versões futuras do código
  const ids = new Set(cache.settings.sections.map((s) => s.id));
  defaultSettings.sections.forEach((s) => !ids.has(s.id) && cache!.settings.sections.push({ ...s }));
  return cache;
}

async function save(db: DemoDB) {
  cache = db;
  await idbSet(KEY, db);
  channel?.postMessage("changed");
  listeners.forEach((l) => l());
}

function readSession(): { userId: string; exp: number } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s.exp || s.exp < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

async function requireUser(db: DemoDB, adminOnly = false) {
  const s = readSession();
  const user = s && db.users.find((u) => u.id === s.userId && u.active);
  if (!user) throw new PermissionError("Sua sessão expirou. Entre novamente.");
  if (adminOnly && user.role !== "admin") throw new PermissionError("Apenas administradores podem fazer isto.");
  return user;
}

function log(db: DemoDB, user: AdminUser, action: string, entity: ActivityLog["entity"], entityName: string) {
  db.logs.unshift({ id: randomId("l"), at: new Date().toISOString(), userId: user.id, userName: user.name, action, entity, entityName });
  db.logs = db.logs.slice(0, 300);
}

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function uniqueSlug(base: string, taken: string[]) {
  let s = slugify(base) || "item";
  let i = 2;
  const root = s;
  while (taken.includes(s)) s = `${root}-${i++}`;
  return s;
}

const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export const demoRepository: Repository = {
  mode: "demo",

  async getPublic(opts) {
    const db = await load();
    const settings = opts?.preview && db.draft ? db.draft : db.settings;
    const data: CatalogData = { categories: db.categories, products: db.products, promotions: db.promotions, settings };
    return clone(data);
  },

  subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  async needsSetup() {
    return (await load()).users.length === 0;
  },

  async setupFirstAdmin({ name, email, password }) {
    const db = await load();
    if (db.users.length > 0) throw new PermissionError("O administrador inicial já foi criado.");
    if (!name.trim() || !validEmail(email)) throw new Error("Informe nome e e-mail válidos.");
    if (password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");
    const { hash, salt } = await hashPassword(password);
    const user: AdminUser = {
      id: randomId("u"), name: name.trim(), email: email.trim().toLowerCase(), role: "admin", active: true,
      passwordHash: hash, salt, createdAt: new Date().toISOString(), lastLoginAt: new Date().toISOString(),
    };
    db.users.push(user);
    log(db, user, "Administrador inicial criado", "usuário", user.name);
    await save(db);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, exp: Date.now() + SESSION_HOURS * 3600e3 }));
    return strip(user);
  },

  async login(email, password) {
    const db = await load();
    const user = db.users.find((u) => u.email === email.trim().toLowerCase());
    const fail = new Error("E-mail ou senha incorretos.");
    if (!user) throw fail;
    const { hash } = await hashPassword(password, user.salt);
    if (hash !== user.passwordHash) throw fail;
    if (!user.active) throw new Error("Este acesso está desativado. Fale com o administrador.");
    user.lastLoginAt = new Date().toISOString();
    log(db, user, "Entrou no painel", "sessão", user.name);
    await save(db);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, exp: Date.now() + SESSION_HOURS * 3600e3 }));
    return strip(user);
  },

  async logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
  },

  async currentUser() {
    const db = await load();
    const s = readSession();
    const u = s && db.users.find((x) => x.id === s.userId && x.active);
    return u ? strip(u) : null;
  },

  async requestPasswordReset() {
    return "No modo demonstração não há envio de e-mail. Peça a um administrador para redefinir sua senha em Usuários. Com o banco de dados ativo, o link de recuperação chega por e-mail.";
  },

  async getAdmin(): Promise<AdminSnapshot> {
    const db = await load();
    await requireUser(db);
    return clone({
      categories: db.categories, products: db.products, promotions: db.promotions, settings: db.settings,
      draft: db.draft, publishedAt: db.publishedAt, users: db.users.map(strip), logs: db.logs,
    });
  },

  async saveProduct(p) {
    const db = await load();
    const user = await requireUser(db);
    if (!p.name.trim()) throw new Error("Informe o nome do produto.");
    if (!db.categories.some((c) => c.id === p.categoryId)) throw new Error("Escolha uma categoria válida.");
    if (p.price != null && (isNaN(p.price) || p.price < 0)) throw new Error("Preço inválido.");
    if (p.promotionalPrice != null && p.price != null && p.promotionalPrice >= p.price)
      throw new Error("O preço promocional precisa ser menor que o preço original.");
    const now = new Date().toISOString();
    const existing = db.products.find((x) => x.id === p.id);
    const taken = db.products.filter((x) => x.id !== p.id).map((x) => x.slug);
    const product: Product = {
      ...p,
      id: p.id || randomId("p"),
      slug: uniqueSlug(p.slug || p.name, taken),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    if (existing) {
      const priceChanged = existing.price !== product.price || existing.promotionalPrice !== product.promotionalPrice;
      db.products = db.products.map((x) => (x.id === product.id ? product : x));
      log(db, user, priceChanged ? "Preço alterado" : "Produto editado", "produto", product.name);
    } else {
      db.products.unshift(product);
      log(db, user, "Produto cadastrado", "produto", product.name);
    }
    await save(db);
    return clone(product);
  },

  async deleteProduct(id) {
    const db = await load();
    const user = await requireUser(db);
    const p = db.products.find((x) => x.id === id);
    if (!p) return;
    db.products = db.products.filter((x) => x.id !== id);
    db.promotions.forEach((pr) => (pr.productIds = pr.productIds?.filter((x) => x !== id)));
    log(db, user, "Produto excluído", "produto", p.name);
    await save(db);
  },

  async duplicateProduct(id) {
    const db = await load();
    const p = db.products.find((x) => x.id === id);
    if (!p) throw new Error("Produto não encontrado.");
    return this.saveProduct({ ...clone(p), id: "", slug: "", name: `${p.name} (cópia)`, active: false });
  },

  async saveCategory(c) {
    const db = await load();
    const user = await requireUser(db);
    if (!c.name.trim()) throw new Error("Informe o nome da categoria.");
    const existing = db.categories.find((x) => x.id === c.id);
    const taken = db.categories.filter((x) => x.id !== c.id).map((x) => x.slug);
    const slug = uniqueSlug(c.slug || c.name, taken);
    const category: Category = {
      ...c,
      id: c.id || randomId("c"),
      slug,
      order: existing?.order ?? Math.max(0, ...db.categories.map((x) => x.order)) + 1,
    };
    if (existing) {
      db.categories = db.categories.map((x) => (x.id === category.id ? category : x));
      log(db, user, "Categoria editada", "categoria", category.name);
    } else {
      db.categories.push(category);
      log(db, user, "Categoria criada", "categoria", category.name);
    }
    await save(db);
    return clone(category);
  },

  async deleteCategory(id, transferTo) {
    const db = await load();
    const user = await requireUser(db);
    const c = db.categories.find((x) => x.id === id);
    if (!c) return;
    const linked = db.products.filter((p) => p.categoryId === id);
    if (linked.length > 0) {
      if (!transferTo || transferTo === id || !db.categories.some((x) => x.id === transferTo))
        throw new Error(`Esta categoria tem ${linked.length} produto(s). Escolha para qual categoria transferi-los.`);
      linked.forEach((p) => (p.categoryId = transferTo));
    }
    db.categories = db.categories.filter((x) => x.id !== id);
    log(db, user, linked.length ? `Categoria excluída (${linked.length} produtos transferidos)` : "Categoria excluída", "categoria", c.name);
    await save(db);
  },

  async moveCategory(id, direction) {
    const db = await load();
    await requireUser(db);
    const list = [...db.categories].sort((a, b) => a.order - b.order);
    const i = list.findIndex((c) => c.id === id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    list.forEach((c, k) => (c.order = k + 1));
    db.categories = list;
    await save(db);
  },

  async savePromotion(p) {
    const db = await load();
    const user = await requireUser(db);
    if (!p.name.trim()) throw new Error("Informe o nome da promoção.");
    if (!(p.price > 0)) throw new Error("Informe o preço da promoção.");
    if (p.startsAt && p.endsAt && p.endsAt < p.startsAt) throw new Error("A data de encerramento é anterior à de início.");
    const existing = db.promotions.find((x) => x.id === p.id);
    const taken = db.promotions.filter((x) => x.id !== p.id).map((x) => x.slug);
    const promo: Promotion = { ...p, id: p.id || randomId("pr"), slug: uniqueSlug(p.slug || p.name, taken) };
    if (existing) {
      db.promotions = db.promotions.map((x) => (x.id === promo.id ? promo : x));
      log(db, user, "Promoção editada", "promoção", promo.name);
    } else {
      db.promotions.push(promo);
      log(db, user, "Promoção criada", "promoção", promo.name);
    }
    await save(db);
    return clone(promo);
  },

  async deletePromotion(id) {
    const db = await load();
    const user = await requireUser(db);
    const p = db.promotions.find((x) => x.id === id);
    if (!p) return;
    db.promotions = db.promotions.filter((x) => x.id !== id);
    log(db, user, "Promoção excluída", "promoção", p.name);
    await save(db);
  },

  async saveDraft(s) {
    const db = await load();
    const user = await requireUser(db, true);
    if (!/^\d{12,13}$/.test(s.identity.whatsappNumber.replace(/\D/g, "")))
      throw new Error("WhatsApp inválido. Use 55 + DDD + número, só dígitos (ex.: 5527999998888).");
    if (s.payment.cashDiscountPercent < 0 || s.payment.cashDiscountPercent > 50) throw new Error("Desconto à vista entre 0% e 50%.");
    if (s.payment.maxInstallments < 1 || s.payment.maxInstallments > 12) throw new Error("Parcelas entre 1 e 12.");
    const logoChanged = db.settings.identity.logo !== s.identity.logo && (db.draft?.identity.logo ?? db.settings.identity.logo) !== s.identity.logo;
    db.draft = clone(s);
    log(db, user, logoChanged ? "Logo atualizada (rascunho)" : "Rascunho da vitrine salvo", "vitrine", s.identity.name);
    await save(db);
  },

  async publishDraft() {
    const db = await load();
    const user = await requireUser(db, true);
    if (!db.draft) return;
    db.settings = db.draft;
    db.draft = null;
    db.publishedAt = new Date().toISOString();
    log(db, user, "Alterações da vitrine publicadas", "vitrine", db.settings.identity.name);
    await save(db);
  },

  async discardDraft() {
    const db = await load();
    const user = await requireUser(db, true);
    db.draft = null;
    log(db, user, "Rascunho descartado", "vitrine", db.settings.identity.name);
    await save(db);
  },

  async saveUser(input: UserInput) {
    const db = await load();
    const me = await requireUser(db, true);
    const email = input.email.trim().toLowerCase();
    if (!input.name.trim() || !validEmail(email)) throw new Error("Informe nome e e-mail válidos.");
    if (db.users.some((u) => u.email === email && u.id !== input.id)) throw new Error("Já existe um usuário com este e-mail.");
    const existing = input.id ? db.users.find((u) => u.id === input.id) : undefined;
    if (!existing && (!input.password || input.password.length < 8)) throw new Error("Defina uma senha com pelo menos 8 caracteres.");
    if (input.password && input.password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");
    if (existing && existing.id === me.id && (!input.active || input.role !== "admin"))
      throw new Error("Você não pode desativar nem rebaixar o seu próprio acesso.");
    const admins = db.users.filter((u) => u.role === "admin" && u.active && u.id !== existing?.id);
    if (existing?.role === "admin" && (input.role !== "admin" || !input.active) && admins.length === 0)
      throw new Error("A loja precisa de pelo menos um administrador ativo.");

    let passwordHash = existing?.passwordHash ?? "";
    let salt = existing?.salt ?? "";
    if (input.password) ({ hash: passwordHash, salt } = await hashPassword(input.password));
    const user: AdminUser = {
      id: existing?.id ?? randomId("u"), name: input.name.trim(), email, role: input.role, active: input.active,
      passwordHash, salt, createdAt: existing?.createdAt ?? new Date().toISOString(), lastLoginAt: existing?.lastLoginAt ?? null,
    };
    if (existing) {
      db.users = db.users.map((u) => (u.id === user.id ? user : u));
      log(db, me, input.password ? "Acesso redefinido" : existing.active && !user.active ? "Usuário desativado" : "Usuário editado", "usuário", user.name);
    } else {
      db.users.push(user);
      log(db, me, `Usuário criado (${user.role === "admin" ? "Administrador" : "Editor"})`, "usuário", user.name);
    }
    await save(db);
    return strip(user);
  },

  async resetDemo() {
    const db = await load();
    const me = await requireUser(db, true);
    const fresh = seed();
    fresh.users = db.users;
    log(fresh, me, "Catálogo restaurado para o original", "vitrine", fresh.settings.identity.name);
    await save(fresh);
  },
};
