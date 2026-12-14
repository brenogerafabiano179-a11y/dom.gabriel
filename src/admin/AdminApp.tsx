"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Image from "next/image";
import {
  Activity, ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, Palette, Tag, Users, X,
} from "lucide-react";
import type { PublicUser } from "@/types/catalog";
import { repo, type AdminSnapshot } from "@/lib/repo";
import { asset, homeUrl } from "@/lib/asset";
import { setSettings } from "@/lib/runtime";
import { ToastProvider } from "./ui";
import { AuthScreen } from "./AuthScreen";
import { Dashboard } from "./views/Dashboard";
import { ProductsView } from "./views/Products";
import { CategoriesView } from "./views/Categories";
import { PromotionsView } from "./views/Promotions";
import { CustomizeView } from "./views/Customize";
import { UsersView } from "./views/Users";
import { ActivityView } from "./views/ActivityLog";

export type ViewId = "painel" | "produtos" | "categorias" | "promocoes" | "personalizar" | "usuarios" | "atividades";

const NAV: { id: ViewId; label: string; icon: typeof Package; adminOnly?: boolean }[] = [
  { id: "painel", label: "Painel", icon: LayoutDashboard },
  { id: "produtos", label: "Produtos", icon: Package },
  { id: "categorias", label: "Categorias", icon: FolderTree },
  { id: "promocoes", label: "Promoções", icon: Tag },
  { id: "personalizar", label: "Personalizar vitrine", icon: Palette, adminOnly: true },
  { id: "usuarios", label: "Usuários", icon: Users, adminOnly: true },
  { id: "atividades", label: "Atividades", icon: Activity },
];

interface AdminCtx {
  user: PublicUser;
  data: AdminSnapshot;
  reload: () => Promise<void>;
  go: (v: ViewId, intent?: string) => void;
  intent: string | null;
  clearIntent: () => void;
}
const Ctx = createContext<AdminCtx | null>(null);
export const useAdmin = () => useContext(Ctx)!;

export function AdminApp() {
  return (
    <ToastProvider>
      <Gate />
    </ToastProvider>
  );
}

function Gate() {
  const [state, setState] = useState<"loading" | "setup" | "login" | "in">("loading");
  const [user, setUser] = useState<PublicUser | null>(null);

  const check = useCallback(async () => {
    const u = await repo.currentUser();
    if (u) {
      setUser(u);
      setState("in");
    } else setState((await repo.needsSetup()) ? "setup" : "login");
  }, []);
  useEffect(() => {
    check();
  }, [check]);

  if (state === "loading") return <Splash />;
  if (state !== "in" || !user)
    return <AuthScreen mode={state === "setup" ? "setup" : "login"} onDone={(u) => { setUser(u); setState("in"); }} />;
  return <Shell user={user} onLogout={async () => { await repo.logout(); setUser(null); setState("login"); }} onSessionLost={check} />;
}

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
    </div>
  );
}

function readHash(isAdmin: boolean): ViewId {
  const h = (typeof window !== "undefined" ? window.location.hash.slice(1) : "") as ViewId;
  const item = NAV.find((n) => n.id === h);
  if (!item || (item.adminOnly && !isAdmin)) return "painel";
  return h;
}

function Shell({ user, onLogout, onSessionLost }: { user: PublicUser; onLogout: () => void; onSessionLost: () => void }) {
  const isAdmin = user.role === "admin";
  const [view, setView] = useState<ViewId>(() => readHash(isAdmin));
  const [data, setData] = useState<AdminSnapshot | null>(null);
  const [menu, setMenu] = useState(false);
  const [intent, setIntent] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const d = await repo.getAdmin();
      setSettings(d.settings);
      setData(d);
    } catch {
      onSessionLost();
    }
  }, [onSessionLost]);

  useEffect(() => {
    reload();
    const off = repo.subscribe(reload);
    const onHash = () => setView(readHash(isAdmin));
    window.addEventListener("hashchange", onHash);
    return () => {
      off();
      window.removeEventListener("hashchange", onHash);
    };
  }, [reload, isAdmin]);

  const go = (v: ViewId, i?: string) => {
    setIntent(i ?? null);
    setView(v);
    setMenu(false);
    history.replaceState(null, "", `#${v}`);
    window.scrollTo({ top: 0 });
  };

  if (!data) return <Splash />;
  const nav = NAV.filter((n) => !n.adminOnly || isAdmin);
  const current = NAV.find((n) => n.id === view)!;

  const sidebar = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="relative block h-11 w-11 overflow-hidden rounded-full ring-1 ring-gold/60">
          <Image src={asset(data.settings.identity.logo)} alt="" fill sizes="44px" className="object-cover" />
        </span>
        <div className="leading-tight">
          <p className="font-serif text-lg font-semibold tracking-wide text-gold-gradient">{data.settings.identity.name.toUpperCase()}</p>
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted">Painel da loja</p>
        </div>
      </div>
      <div className="gold-hairline mx-5 opacity-30" />
      <ul className="mt-4 flex-1 space-y-1 px-3">
        {nav.map((n) => {
          const on = view === n.id;
          const Icon = n.icon;
          return (
            <li key={n.id}>
              <a
                href={`#${n.id}`}
                onClick={(e) => { e.preventDefault(); go(n.id); }}
                className={`flex h-12 items-center gap-3 rounded-xl px-4 text-[14px] font-semibold transition ${
                  on ? "bg-gold/10 text-gold-light ring-1 ring-gold/30" : "text-muted hover:bg-white/[0.03] hover:text-text"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                {n.label}
                {n.id === "personalizar" && data.draft && <span className="ml-auto h-2 w-2 rounded-full bg-gold" title="Rascunho não publicado" />}
              </a>
            </li>
          );
        })}
      </ul>
      <div className="space-y-2 p-3">
        <a href={homeUrl()} target="_blank" rel="noopener" className="flex h-11 items-center gap-2 rounded-xl px-4 text-[13px] text-muted hover:text-gold-light">
          <ExternalLink className="h-4 w-4" /> Ver vitrine pública
        </a>
        <div className="rounded-xl border border-line p-3">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-[11px] text-muted">{user.email}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="rounded-full border border-gold/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-light">
              {isAdmin ? "Administrador" : "Editor"}
            </span>
            <button type="button" onClick={onLogout} className="flex items-center gap-1 text-[12px] text-muted hover:text-red-300">
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  return (
    <Ctx.Provider value={{ user, data, reload, go, intent, clearIntent: () => setIntent(null) }}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[272px_1fr]">
        <aside className="sticky top-0 hidden h-dvh border-r border-line bg-ink-2 lg:block">{sidebar}</aside>

        {menu && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <button type="button" aria-label="Fechar menu" className="animate-fade absolute inset-0 bg-black/70" onClick={() => setMenu(false)} />
            <aside className="animate-sheet absolute inset-y-0 left-0 w-[86%] max-w-[300px] border-r border-line bg-ink-2">{sidebar}</aside>
          </div>
        )}

        <div className="min-w-0">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-ink/85 px-4 backdrop-blur-xl sm:px-8">
            <button type="button" aria-label="Abrir menu" onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="font-serif text-2xl">{current.label}</h1>
            {repo.mode === "demo" && (
              <span className="ml-auto hidden rounded-full border border-gold/30 px-3 py-1 text-[11px] text-gold-light sm:inline" title="Os dados ficam salvos neste navegador até o banco de dados ser contratado.">
                Modo demonstração
              </span>
            )}
          </header>
          <main className="px-4 py-6 pb-24 sm:px-8 sm:py-8">
            {view === "painel" && <Dashboard />}
            {view === "produtos" && <ProductsView />}
            {view === "categorias" && <CategoriesView />}
            {view === "promocoes" && <PromotionsView />}
            {view === "personalizar" && isAdmin && <CustomizeView />}
            {view === "usuarios" && isAdmin && <UsersView />}
            {view === "atividades" && <ActivityView />}
          </main>
        </div>
      </div>
    </Ctx.Provider>
  );
}
