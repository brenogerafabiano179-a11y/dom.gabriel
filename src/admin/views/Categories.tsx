"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import type { Category, CategoryIconName } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { CategoryIcon } from "@/components/icons";
import { homeUrl } from "@/lib/asset";
import { useAdmin } from "../AdminApp";
import { Button, Confirm, Field, ImageUploader, Modal, Toggle, inputCls, useAction, useToast } from "../ui";

const ICONS: { id: CategoryIconName; label: string }[] = [
  { id: "shirt", label: "Camiseta" }, { id: "tank", label: "Regata" }, { id: "polo", label: "Polo" },
  { id: "social", label: "Social" }, { id: "shorts", label: "Bermuda" }, { id: "sneaker", label: "Tênis" },
  { id: "sandal", label: "Chinelo" }, { id: "winter", label: "Inverno" }, { id: "accessory", label: "Acessório" },
  { id: "underwear", label: "Íntima" }, { id: "looks", label: "Looks" },
];

export function CategoriesView() {
  const { data } = useAdmin();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [transferTo, setTransferTo] = useState("");
  const { run } = useAction();
  const toast = useToast();
  const cats = [...data.categories].sort((a, b) => a.order - b.order);
  const count = (id: string) => data.products.filter((p) => p.categoryId === id).length;

  const copyLink = async (c: Category) => {
    const url = homeUrl(`#${c.slug}`);
    try {
      await navigator.clipboard.writeText(url);
      toast("ok", "Link da categoria copiado.");
    } catch {
      toast("error", `Copie manualmente: ${url}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">A ordem aqui é a ordem na vitrine. Cada categoria tem um link próprio para mandar ao cliente.</p>
        <Button className="shrink-0" onClick={() => setEditing({ id: "", slug: "", name: "", icon: "shirt", order: 0, active: true })}>
          <Plus className="h-4 w-4" /> Nova
        </Button>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-ink-2">
        {cats.map((c, i) => (
          <li key={c.id} className={`flex items-center gap-3 px-3 py-3 sm:px-4 ${c.active ? "" : "opacity-60"}`}>
            <div className="flex flex-col">
              <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => run(() => repo.moveCategory(c.id, -1))} className="grid h-7 w-8 place-items-center text-muted hover:text-gold-light disabled:opacity-20"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label="Descer" disabled={i === cats.length - 1} onClick={() => run(() => repo.moveCategory(c.id, 1))} className="grid h-7 w-8 place-items-center text-muted hover:text-gold-light disabled:opacity-20"><ArrowDown className="h-4 w-4" /></button>
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold"><CategoryIcon name={c.icon} className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name} {!c.active && <span className="text-[11px] font-normal text-muted">(inativa)</span>}</p>
              <p className="truncate text-[12px] text-muted">/#{c.slug} · {count(c.id)} produto(s)</p>
            </div>
            <div className="flex gap-1">
              <IconAct label="Copiar link" onClick={() => copyLink(c)}><Copy className="h-4 w-4" /></IconAct>
              <IconAct label="Editar" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></IconAct>
              <IconAct label="Excluir" danger onClick={() => { setDeleting(c); setTransferTo(""); }}><Trash2 className="h-4 w-4" /></IconAct>
            </div>
          </li>
        ))}
      </ul>

      {editing && <CategoryForm initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          danger
          title="Excluir categoria?"
          confirmLabel={count(deleting.id) ? "Transferir e excluir" : "Excluir"}
          text={
            count(deleting.id)
              ? `“${deleting.name}” tem ${count(deleting.id)} produto(s). Escolha para onde eles vão antes de excluir.`
              : `“${deleting.name}” será excluída e o link dela deixa de funcionar.`
          }
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            const ok = await run(() => repo.deleteCategory(deleting.id, transferTo || null).then(() => true), "Categoria excluída.");
            if (ok) setDeleting(null);
          }}
        >
          {count(deleting.id) > 0 && (
            <Field label="Transferir produtos para" className="mt-4">
              <select className={inputCls} value={transferTo} onChange={(e) => setTransferTo(e.target.value)}>
                <option value="">Escolha a categoria</option>
                {cats.filter((c) => c.id !== deleting.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          )}
        </Confirm>
      )}
    </div>
  );
}

function IconAct({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`grid h-10 w-10 place-items-center rounded-full border border-line ${danger ? "text-red-300 hover:border-red-400/60" : "text-muted hover:border-gold/60 hover:text-gold-light"}`}>
      {children}
    </button>
  );
}

function CategoryForm({ initial, onClose }: { initial: Category; onClose: () => void }) {
  const [c, setC] = useState(initial);
  const { run, busy } = useAction();
  const set = <K extends keyof Category>(k: K, v: Category[K]) => setC((x) => ({ ...x, [k]: v }));
  return (
    <Modal title={initial.id ? "Editar categoria" : "Nova categoria"} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => repo.saveCategory(c), "Categoria salva.")) onClose();
        }}
      >
        <Field label="Nome"><input className={inputCls} value={c.name} onChange={(e) => set("name", e.target.value)} required /></Field>
        <Field label="Endereço (slug)" hint="Usado no link: vitrine/#endereco. Em branco = gerado pelo nome. Mudar o endereço quebra links já enviados.">
          <input className={inputCls} value={c.slug} onChange={(e) => set("slug", e.target.value)} placeholder="bermudas" />
        </Field>
        <Field label="Ícone">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {ICONS.map((i) => (
              <button key={i.id} type="button" onClick={() => set("icon", i.id)} aria-pressed={c.icon === i.id} title={i.label}
                className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-[10px] ${c.icon === i.id ? "border-gold bg-gold/10 text-gold-light" : "border-line text-muted hover:border-gold/40"}`}>
                <CategoryIcon name={i.id} className="h-6 w-6" />{i.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Imagem de capa (opcional)">
          <ImageUploader single images={c.coverImage ? [c.coverImage] : []} onChange={(imgs) => set("coverImage", imgs[0])} />
        </Field>
        <Toggle checked={c.active} onChange={(v) => set("active", v)} label="Categoria ativa" description="Inativa = some da vitrine (produtos também)" />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" busy={busy}>Salvar</Button>
        </div>
      </form>
    </Modal>
  );
}
