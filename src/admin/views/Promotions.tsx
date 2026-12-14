"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import type { Promotion } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { asset } from "@/lib/asset";
import { useAdmin } from "../AdminApp";
import { Button, Confirm, Field, ImageUploader, Modal, Toggle, inputCls, money, parseMoney, useAction } from "../ui";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function promoStatus(p: Promotion) {
  const t = today();
  if (!p.active) return { label: "Inativa", tone: "muted" };
  if (p.startsAt && p.startsAt > t) return { label: "Agendada", tone: "gold" };
  if (p.endsAt && p.endsAt < t) return { label: "Encerrada", tone: "muted" };
  return { label: "No ar", tone: "live" };
}

const empty = (): Promotion => ({
  id: "", slug: "", name: "", tagline: "", description: "", price: 0, items: [], productIds: [], image: "", active: true, startsAt: today(), endsAt: null,
});

export function PromotionsView() {
  const { data, intent, clearIntent } = useAdmin();
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [deleting, setDeleting] = useState<Promotion | null>(null);
  const { run } = useAction();

  useEffect(() => {
    if (intent === "new") {
      setEditing(empty());
      clearIntent();
    }
  }, [intent, clearIntent]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">Combos e campanhas aparecem na seção de promoções da vitrine. As encerradas saem sozinhas.</p>
        <Button className="shrink-0" onClick={() => setEditing(empty())}><Plus className="h-4 w-4" /> Nova</Button>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        {data.promotions.map((p) => {
          const s = promoStatus(p);
          return (
            <li key={p.id} className="flex min-w-0 gap-3 rounded-xl border border-line bg-ink-2 p-3">
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-ink">
                {p.image && <Image src={asset(p.image)} alt="" fill sizes="96px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${s.tone === "live" ? "bg-gold text-ink" : s.tone === "gold" ? "border border-gold/50 text-gold-light" : "border border-line text-muted"}`}>{s.label}</span>
                <p className="mt-1 truncate font-semibold">{p.name}</p>
                <p className="text-lg font-bold text-gold-light">{money(p.price)}</p>
                <p className="flex items-center gap-1 text-[11px] text-muted">
                  <CalendarClock className="h-3 w-3" />
                  {p.startsAt ? new Date(p.startsAt + "T12:00").toLocaleDateString("pt-BR") : "Sem início"} → {p.endsAt ? new Date(p.endsAt + "T12:00").toLocaleDateString("pt-BR") : "sem fim"}
                </p>
                <div className="mt-auto flex gap-1 pt-2">
                  <button type="button" aria-label="Editar" onClick={() => setEditing(p)} className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted hover:border-gold/60 hover:text-gold-light"><Pencil className="h-4 w-4" /></button>
                  <button type="button" aria-label="Excluir" onClick={() => setDeleting(p)} className="grid h-10 w-10 place-items-center rounded-full border border-line text-red-300 hover:border-red-400/60"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {data.promotions.length === 0 && <p className="rounded-xl border border-dashed border-line py-12 text-center text-muted">Nenhuma promoção cadastrada.</p>}

      {editing && <PromotionForm initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm danger title="Excluir promoção?" text={`“${deleting.name}” será removida da vitrine. Esta ação não pode ser desfeita.`} confirmLabel="Excluir"
          onClose={() => setDeleting(null)}
          onConfirm={async () => { await run(() => repo.deletePromotion(deleting.id), "Promoção excluída."); setDeleting(null); }} />
      )}
    </div>
  );
}

function PromotionForm({ initial, onClose }: { initial: Promotion; onClose: () => void }) {
  const { data } = useAdmin();
  const [p, setP] = useState(initial);
  const [price, setPrice] = useState(initial.price ? initial.price.toFixed(2).replace(".", ",") : "");
  const [items, setItems] = useState(initial.items.join(" + "));
  const { run, busy } = useAction();
  const set = <K extends keyof Promotion>(k: K, v: Promotion[K]) => setP((x) => ({ ...x, [k]: v }));
  const toggleProduct = (id: string) =>
    set("productIds", (p.productIds ?? []).includes(id) ? (p.productIds ?? []).filter((x) => x !== id) : [...(p.productIds ?? []), id]);

  return (
    <Modal title={initial.id ? "Editar promoção" : "Nova promoção"} onClose={onClose} wide>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const saved = await run(
            () => repo.savePromotion({
              ...p,
              price: parseMoney(price) ?? 0,
              tagline: p.tagline || p.name,
              items: items.split("+").map((s) => s.trim()).filter(Boolean),
              startsAt: p.startsAt || null,
              endsAt: p.endsAt || null,
            }),
            "Promoção salva.",
          );
          if (saved) onClose();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome da promoção"><input className={inputCls} value={p.name} onChange={(e) => set("name", e.target.value)} required placeholder="Combo Camisa + Bermuda" /></Field>
          <Field label="Chamada curta" hint="Título grande no card. Ex.: Look completo"><input className={inputCls} value={p.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
          <Field label="Preço (R$)"><input className={inputCls} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required placeholder="160,00" /></Field>
          <Field label="O que vem no combo" hint="Separe por “+”. Ex.: 1 camisa + 1 bermuda"><input className={inputCls} value={items} onChange={(e) => setItems(e.target.value)} /></Field>
          <Field label="Início"><input type="date" className={inputCls} value={p.startsAt ?? ""} onChange={(e) => set("startsAt", e.target.value)} /></Field>
          <Field label="Encerramento" hint="Em branco = sem data para acabar"><input type="date" className={inputCls} value={p.endsAt ?? ""} onChange={(e) => set("endsAt", e.target.value)} /></Field>
        </div>
        <Field label="Descrição"><textarea className={`${inputCls} h-20 py-3`} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <Field label="Imagem">
          <ImageUploader single images={p.image ? [p.image] : []} onChange={(imgs) => set("image", imgs[0] ?? "")} />
        </Field>
        <Field label="Produtos relacionados (opcional)">
          <div className="grid max-h-56 gap-1.5 overflow-y-auto rounded-lg border border-line p-2 sm:grid-cols-2">
            {data.products.map((pr) => (
              <label key={pr.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-white/[0.03]">
                <input type="checkbox" className="h-4 w-4 accent-[var(--color-gold)]" checked={(p.productIds ?? []).includes(pr.id)} onChange={() => toggleProduct(pr.id)} />
                <span className="truncate">{pr.name}</span>
              </label>
            ))}
          </div>
        </Field>
        <Toggle checked={p.active} onChange={(v) => set("active", v)} label="Promoção ativa" />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" busy={busy}>Salvar promoção</Button>
        </div>
      </form>
    </Modal>
  );
}
