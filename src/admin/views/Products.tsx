"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Copy, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Product } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { asset } from "@/lib/asset";
import { CrownIcon } from "@/components/icons";
import { useAdmin } from "../AdminApp";
import { Button, Confirm, Field, ImageUploader, Modal, Toggle, inputCls, money, parseMoney, useAction } from "../ui";

const ROUPAS = ["P", "M", "G", "GG"];
const CALCADOS = ["38", "39", "40", "41", "42", "43", "44"];

const empty = (categoryId: string): Product => ({
  id: "", slug: "", name: "", brand: "", categoryId, price: null, promotionalPrice: null, cashPriceOverride: null,
  images: [], sizes: [...ROUPAS], colors: [], featured: false, description: "", active: true, createdAt: "",
});

export function ProductsView() {
  const { data, intent, clearIntent } = useAdmin();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("recent");
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const { run } = useAction();
  const catName = (id: string) => data.categories.find((c) => c.id === id)?.name ?? "Sem categoria";

  useEffect(() => {
    if (intent === "new") {
      setEditing(empty(data.categories[0]?.id ?? ""));
      clearIntent();
    }
  }, [intent, clearIntent, data.categories]);

  const list = useMemo(() => {
    const n = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    let l = data.products.filter(
      (p) =>
        (!cat || p.categoryId === cat) &&
        (!status || (status === "active" ? p.active : status === "inactive" ? !p.active : p.promotionalPrice != null)) &&
        (!q || n(`${p.name} ${p.brand ?? ""}`).includes(n(q))),
    );
    const price = (p: Product) => p.promotionalPrice ?? p.price ?? Infinity;
    l = [...l].sort((a, b) =>
      sort === "price-asc" ? price(a) - price(b)
      : sort === "price-desc" ? (b.promotionalPrice ?? b.price ?? -1) - (a.promotionalPrice ?? a.price ?? -1)
      : sort === "name" ? a.name.localeCompare(b.name)
      : (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt),
    );
    return l;
  }, [data.products, q, cat, status, sort]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className={`${inputCls} pl-10`} placeholder="Buscar por nome ou marca" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar produtos" />
        </label>
        <div className="grid grid-cols-3 gap-2 lg:flex [&>select]:min-w-0">
          <select className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filtrar por categoria">
            <option value="">Categorias</option>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por status">
            <option value="">Status</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
            <option value="sale">Em promoção</option>
          </select>
          <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
            <option value="recent">Mais recentes</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
            <option value="name">Nome A–Z</option>
          </select>
        </div>
        <Button onClick={() => setEditing(empty(cat || data.categories[0]?.id || ""))} className="h-12 shrink-0">
          <Plus className="h-4 w-4" /> Novo produto
        </Button>
      </div>

      <p className="text-xs text-muted">{list.length} de {data.products.length} produtos</p>

      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {list.map((p) => (
          <li key={p.id} className={`flex min-w-0 gap-3 rounded-xl border bg-ink-2 p-3 ${p.active ? "border-line" : "border-line/60 opacity-70"}`}>
            <button type="button" onClick={() => setEditing(p)} className="relative h-28 w-22 shrink-0 overflow-hidden rounded-lg bg-ink" aria-label={`Editar ${p.name}`}>
              {p.images[0] ? <Image src={asset(p.images[0])} alt="" fill sizes="90px" className="object-cover" /> : <span className="grid h-full place-items-center text-gold/50"><CrownIcon className="h-4 w-7" /></span>}
            </button>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-[10px] uppercase tracking-widest text-gold/80">{catName(p.categoryId)}{p.brand ? ` · ${p.brand}` : ""}</p>
              <p className="truncate font-semibold">{p.name}</p>
              <p className="text-sm">
                {p.price == null ? <span className="text-muted">Consulte o valor</span>
                  : p.promotionalPrice != null ? <><span className="text-muted line-through">{money(p.price)}</span> <strong className="text-gold-light">{money(p.promotionalPrice)}</strong></>
                  : money(p.price)}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {!p.active && <Badge>Inativo</Badge>}
                {p.featured && <Badge gold>Destaque</Badge>}
                {p.promotionalPrice != null && <Badge red>Promoção</Badge>}
              </div>
              <div className="mt-auto flex gap-1 pt-2">
                <Act label="Editar" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Act>
                <Act label={p.active ? "Desativar" : "Ativar"} onClick={() => run(() => repo.saveProduct({ ...p, active: !p.active }), p.active ? "Produto desativado." : "Produto ativado na vitrine.")}>
                  {p.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Act>
                <Act label="Duplicar" onClick={() => run(() => repo.duplicateProduct(p.id), "Cópia criada (inativa).")}><Copy className="h-4 w-4" /></Act>
                <Act label="Excluir" onClick={() => setDeleting(p)} danger><Trash2 className="h-4 w-4" /></Act>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="rounded-xl border border-dashed border-line py-12 text-center text-muted">Nenhum produto encontrado.</p>}

      {editing && <ProductForm initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          danger
          title="Excluir produto?"
          text={`"${deleting.name}" será removido da vitrine e do painel. Esta ação não pode ser desfeita. Se quiser só tirar da vitrine, use Desativar.`}
          confirmLabel="Excluir"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await run(() => repo.deleteProduct(deleting.id), "Produto excluído.");
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function Badge({ children, gold, red }: { children: React.ReactNode; gold?: boolean; red?: boolean }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${red ? "bg-wine text-white" : gold ? "border border-gold/50 text-gold-light" : "border border-line text-muted"}`}>
      {children}
    </span>
  );
}

function Act({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={`grid h-10 w-10 place-items-center rounded-full border border-line transition ${danger ? "text-red-300 hover:border-red-400/60" : "text-muted hover:border-gold/60 hover:text-gold-light"}`}>
      {children}
    </button>
  );
}

function ProductForm({ initial, onClose }: { initial: Product; onClose: () => void }) {
  const { data } = useAdmin();
  const [p, setP] = useState<Product>(initial);
  const [price, setPrice] = useState(initial.price?.toFixed(2).replace(".", ",") ?? "");
  const [onSale, setOnSale] = useState(initial.promotionalPrice != null);
  const [promo, setPromo] = useState(initial.promotionalPrice?.toFixed(2).replace(".", ",") ?? "");
  const [hasCash, setHasCash] = useState(initial.cashPriceOverride != null);
  const [cash, setCash] = useState(initial.cashPriceOverride?.toFixed(2).replace(".", ",") ?? "");
  const [sizesText, setSizesText] = useState(initial.sizes.join(", "));
  const [colorsText, setColorsText] = useState((initial.colors ?? []).join(", "));
  const { run, busy } = useAction();
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceN = parseMoney(price);
    const saved = await run(
      () =>
        repo.saveProduct({
          ...p,
          brand: p.brand?.trim() || undefined,
          price: priceN,
          promotionalPrice: onSale ? parseMoney(promo) : null,
          cashPriceOverride: hasCash ? parseMoney(cash) : null,
          sizes: list(sizesText),
          colors: list(colorsText),
        }),
      initial.id ? "Produto atualizado. Já aparece na vitrine." : "Produto cadastrado.",
    );
    if (saved) onClose();
  };

  return (
    <Modal title={initial.id ? "Editar produto" : "Novo produto"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Fotografias" hint="A primeira foto é a principal. Use as setas para reordenar.">
          <ImageUploader images={p.images} onChange={(imgs) => set("images", imgs)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome do produto"><input className={inputCls} value={p.name} onChange={(e) => set("name", e.target.value)} required /></Field>
          <Field label="Marca"><input className={inputCls} value={p.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="Ex.: Mormaii" /></Field>
          <Field label="Categoria">
            <select className={inputCls} value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)} required>
              {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Preço original (R$)" hint="Deixe vazio para mostrar “Consulte o valor”.">
            <input className={inputCls} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="79,90" />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle checked={onSale} onChange={setOnSale} label="Produto em promoção" description="Mostra “de / por” na vitrine" />
          {onSale && (
            <Field label="Preço promocional (R$)"><input className={inputCls} inputMode="decimal" value={promo} onChange={(e) => setPromo(e.target.value)} required /></Field>
          )}
          <Toggle checked={hasCash} onChange={setHasCash} label="Preço especial à vista" description="Substitui o desconto automático" />
          {hasCash && (
            <Field label="Preço à vista (R$)"><input className={inputCls} inputMode="decimal" value={cash} onChange={(e) => setCash(e.target.value)} required /></Field>
          )}
        </div>

        <Field label="Descrição">
          <textarea className={`${inputCls} h-24 py-3`} value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tamanhos" hint="Separe por vírgula.">
            <input className={inputCls} value={sizesText} onChange={(e) => setSizesText(e.target.value)} />
            <span className="mt-2 flex gap-2">
              <button type="button" className="rounded-full border border-line px-3 py-1 text-[11px] text-muted hover:border-gold/50" onClick={() => setSizesText(ROUPAS.join(", "))}>P–GG</button>
              <button type="button" className="rounded-full border border-line px-3 py-1 text-[11px] text-muted hover:border-gold/50" onClick={() => setSizesText(CALCADOS.join(", "))}>38–44</button>
              <button type="button" className="rounded-full border border-line px-3 py-1 text-[11px] text-muted hover:border-gold/50" onClick={() => setSizesText("")}>Tamanho único</button>
            </span>
          </Field>
          <Field label="Cores disponíveis" hint="Separe por vírgula.">
            <input className={inputCls} value={colorsText} onChange={(e) => setColorsText(e.target.value)} placeholder="Preta, Branca" />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle checked={p.featured} onChange={(v) => set("featured", v)} label="Produto em destaque" description="Aparece na faixa “Em destaque”" />
          <Toggle checked={p.active} onChange={(v) => set("active", v)} label="Ativo na vitrine" description="Desligado = só no painel" />
        </div>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" busy={busy}>{initial.id ? "Salvar alterações" : "Cadastrar produto"}</Button>
        </div>
      </form>
    </Modal>
  );
}
