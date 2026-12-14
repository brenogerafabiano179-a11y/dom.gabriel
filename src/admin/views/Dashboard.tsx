"use client";

import { ArrowRight, Eye, EyeOff, FolderTree, Package, Palette, Percent, Plus, Settings, Tag } from "lucide-react";
import { useAdmin } from "../AdminApp";
import { fmtDate } from "../ui";

export function Dashboard() {
  const { data, go, user } = useAdmin();
  const isAdmin = user.role === "admin";
  const p = data.products;
  const stats = [
    { label: "Produtos cadastrados", value: p.length, icon: Package },
    { label: "Ativos na vitrine", value: p.filter((x) => x.active).length, icon: Eye },
    { label: "Inativos", value: p.filter((x) => !x.active).length, icon: EyeOff },
    { label: "Em promoção", value: p.filter((x) => x.promotionalPrice != null && x.price != null && x.promotionalPrice < x.price).length, icon: Percent },
    { label: "Categorias", value: data.categories.length, icon: FolderTree },
  ];
  const shortcuts = [
    { label: "Cadastrar produto", icon: Plus, onClick: () => go("produtos", "new") },
    { label: "Gerenciar produtos", icon: Package, onClick: () => go("produtos") },
    { label: "Gerenciar categorias", icon: FolderTree, onClick: () => go("categorias") },
    { label: "Criar promoção", icon: Tag, onClick: () => go("promocoes", "new") },
    ...(isAdmin
      ? [
          { label: "Personalizar vitrine", icon: Palette, onClick: () => go("personalizar") },
          { label: "Configurações", icon: Settings, onClick: () => go("personalizar", "payment") },
        ]
      : []),
  ];
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-muted">{hello},</p>
        <p className="font-serif text-4xl">{user.name.split(" ")[0]}</p>
      </div>

      {data.draft && isAdmin && (
        <button type="button" onClick={() => go("personalizar")} className="flex w-full items-center justify-between rounded-xl border border-gold/40 bg-gold/5 px-4 py-3 text-left text-sm text-gold-light">
          Há alterações da vitrine em rascunho, ainda não publicadas.
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-line bg-ink-2 p-4">
            <Icon className="h-5 w-5 text-gold" strokeWidth={1.6} />
            <p className="mt-3 text-3xl font-bold">{value}</p>
            <p className="text-[12px] text-muted">{label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.25em] text-muted">Atalhos</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shortcuts.map(({ label, icon: Icon, onClick }) => (
            <button key={label} type="button" onClick={onClick} className="group flex min-h-20 items-center gap-3 rounded-xl border border-line bg-ink-2 p-4 text-left transition hover:border-gold/50">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/40 text-gold group-hover:bg-gold group-hover:text-ink">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.25em] text-muted">Últimas alterações</h2>
          <button type="button" onClick={() => go("atividades")} className="text-[12px] text-gold-light hover:underline">Ver tudo</button>
        </div>
        <ul className="divide-y divide-line rounded-xl border border-line bg-ink-2">
          {data.logs.slice(0, 6).map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="min-w-0">
                <span className="font-semibold">{l.action}</span>
                <span className="text-muted"> · {l.entityName}</span>
                <span className="block text-[11px] text-muted">por {l.userName}</span>
              </span>
              <span className="shrink-0 text-[11px] text-muted">{fmtDate(l.at)}</span>
            </li>
          ))}
          {data.logs.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">Nenhuma alteração ainda.</li>}
        </ul>
      </section>
    </div>
  );
}
