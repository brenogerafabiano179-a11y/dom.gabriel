"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Eye, Monitor, RotateCcw, Rocket, Save, Smartphone } from "lucide-react";
import type { StoreSettings } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { SECTION_LABELS } from "@/data/settings";
import { homeUrl } from "@/lib/asset";
import { useAdmin } from "../AdminApp";
import { Button, Confirm, Field, ImageUploader, Modal, Toggle, fmtDate, inputCls, useAction } from "../ui";

const ACCENTS = [
  { label: "Dourado (original)", value: "#d4af37" },
  { label: "Champanhe", value: "#e2c48a" },
  { label: "Bronze", value: "#c08a4a" },
  { label: "Prata", value: "#c9ccd1" },
  { label: "Vinho", value: "#b23a48" },
];
const BACKGROUNDS = [
  { label: "Preto (original)", value: "#0a0a0a" },
  { label: "Grafite", value: "#16171a" },
  { label: "Café", value: "#15100c" },
  { label: "Azul noite", value: "#0b1020" },
];

type Tab = "identity" | "look" | "sections" | "payment";

export function CustomizeView() {
  const { data, intent, clearIntent } = useAdmin();
  const base = data.draft ?? data.settings;
  const [s, setS] = useState<StoreSettings>(base);
  const [tab, setTab] = useState<Tab>("identity");
  const [preview, setPreview] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [resetAll, setResetAll] = useState(false);
  const { run, busy } = useAction();
  const lastBase = useRef(JSON.stringify(base));

  useEffect(() => {
    if (intent === "payment") {
      setTab("payment");
      clearIntent();
    }
  }, [intent, clearIntent]);

  // recarrega o formulário quando o rascunho muda fora daqui (outra aba, descarte, publicação)
  useEffect(() => {
    const b = JSON.stringify(base);
    if (b !== lastBase.current) {
      lastBase.current = b;
      setS(JSON.parse(b));
    }
  }, [base]);

  const dirty = useMemo(() => JSON.stringify(s) !== JSON.stringify(base), [s, base]);
  const up = <K extends keyof StoreSettings>(k: K, v: Partial<StoreSettings[K]>) => setS((x) => ({ ...x, [k]: { ...x[k], ...v } }));

  const saveDraft = () => run(() => repo.saveDraft(s).then(() => true), "Rascunho salvo. A vitrine pública ainda não mudou.");
  const openPreview = async () => {
    if (dirty && !(await saveDraft())) return;
    setPreview(true);
  };
  const publish = async () => {
    if (dirty && !(await saveDraft())) return;
    await run(() => repo.publishDraft(), "Alterações publicadas na vitrine!");
  };
  const moveSection = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= s.sections.length) return;
    const n = [...s.sections];
    [n[i], n[j]] = [n[j], n[i]];
    setS({ ...s, sections: n });
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "identity", label: "Identidade" },
    { id: "look", label: "Aparência" },
    { id: "sections", label: "Seções" },
    { id: "payment", label: "Condições" },
  ];

  return (
    <div className="space-y-5 pb-24">
      <div className="rounded-xl border border-line bg-ink-2 px-4 py-3 text-sm">
        {data.draft ? (
          <span className="text-gold-light">● Rascunho salvo, ainda não publicado.</span>
        ) : (
          <span className="text-muted">Vitrine publicada {data.publishedAt ? `em ${fmtDate(data.publishedAt)}` : "com a configuração original"}. Nenhum rascunho pendente.</span>
        )}
        {dirty && <span className="ml-2 text-muted">· Há mudanças não salvas neste formulário.</span>}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`h-10 shrink-0 rounded-full px-4 text-[13px] font-semibold ${tab === t.id ? "bg-gold text-ink" : "border border-line text-muted hover:border-gold/50"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "identity" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome da loja"><input className={inputCls} value={s.identity.name} onChange={(e) => up("identity", { name: e.target.value })} /></Field>
          <Field label="Slogan"><input className={inputCls} value={s.identity.slogan} onChange={(e) => up("identity", { slogan: e.target.value })} /></Field>
          <Field label="WhatsApp da loja" hint="55 + DDD + número, só dígitos. Ex.: 5527999998888">
            <input className={inputCls} inputMode="numeric" value={s.identity.whatsappNumber} onChange={(e) => up("identity", { whatsappNumber: e.target.value.replace(/\D/g, "") })} />
          </Field>
          <Field label="Localização"><input className={inputCls} value={s.identity.location} onChange={(e) => up("identity", { location: e.target.value })} /></Field>
          <Field label="Link do Instagram"><input className={inputCls} value={s.identity.instagramUrl} onChange={(e) => up("identity", { instagramUrl: e.target.value })} /></Field>
          <Field label="@ do Instagram"><input className={inputCls} value={s.identity.instagramHandle} onChange={(e) => up("identity", { instagramHandle: e.target.value })} /></Field>
          <Field label="Texto de apresentação" className="sm:col-span-2">
            <textarea className={`${inputCls} h-20 py-3`} value={s.identity.about} onChange={(e) => up("identity", { about: e.target.value })} />
          </Field>
          <Field label="Logo" hint="Imagem quadrada, de preferência em alta resolução." className="sm:col-span-2">
            <div className="max-w-[140px]"><ImageUploader single images={[s.identity.logo]} onChange={(imgs) => imgs[0] && up("identity", { logo: imgs[0] })} /></div>
          </Field>
        </div>
      )}

      {tab === "look" && (
        <div className="space-y-6">
          <Field label="Cor de destaque">
            <div className="flex flex-wrap items-center gap-2">
              {ACCENTS.map((a) => (
                <button key={a.value} type="button" onClick={() => up("theme", { accent: a.value })} className={`flex h-11 items-center gap-2 rounded-full border px-3 text-[12px] ${s.theme.accent === a.value ? "border-gold text-text" : "border-line text-muted"}`}>
                  <span className="h-5 w-5 rounded-full" style={{ background: a.value }} />{a.label}
                </button>
              ))}
              <input type="color" aria-label="Outra cor de destaque" value={s.theme.accent} onChange={(e) => up("theme", { accent: e.target.value })} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-transparent" />
            </div>
          </Field>
          <Field label="Cor de fundo" hint="Fundos escuros mantêm o visual de boutique.">
            <div className="flex flex-wrap items-center gap-2">
              {BACKGROUNDS.map((a) => (
                <button key={a.value} type="button" onClick={() => up("theme", { background: a.value })} className={`flex h-11 items-center gap-2 rounded-full border px-3 text-[12px] ${s.theme.background === a.value ? "border-gold text-text" : "border-line text-muted"}`}>
                  <span className="h-5 w-5 rounded-full ring-1 ring-white/20" style={{ background: a.value }} />{a.label}
                </button>
              ))}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título principal"><input className={inputCls} value={s.hero.title} onChange={(e) => up("hero", { title: e.target.value })} /></Field>
            <Field label="Palavra em destaque (dourada)"><input className={inputCls} value={s.hero.highlight} onChange={(e) => up("hero", { highlight: e.target.value })} /></Field>
            <Field label="Texto de apoio" className="sm:col-span-2">
              <textarea className={`${inputCls} h-20 py-3`} value={s.hero.subtitle} onChange={(e) => up("hero", { subtitle: e.target.value })} />
            </Field>
          </div>
          <Field label="Imagens da abertura" hint="Principal (grande), segunda e terceira.">
            <div className="grid max-w-md grid-cols-3 gap-2">
              <ImageUploader single images={[s.hero.image]} onChange={(i) => i[0] && up("hero", { image: i[0] })} />
              <ImageUploader single images={[s.hero.secondaryImage]} onChange={(i) => i[0] && up("hero", { secondaryImage: i[0] })} />
              <ImageUploader single images={[s.hero.tertiaryImage]} onChange={(i) => i[0] && up("hero", { tertiaryImage: i[0] })} />
            </div>
          </Field>
        </div>
      )}

      {tab === "sections" && (
        <ul className="space-y-2">
          {s.sections.map((sec, i) => (
            <li key={sec.id} className="flex items-center gap-2">
              <div className="flex flex-col">
                <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => moveSection(i, -1)} className="grid h-6 w-8 place-items-center text-muted hover:text-gold-light disabled:opacity-20"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" aria-label="Descer" disabled={i === s.sections.length - 1} onClick={() => moveSection(i, 1)} className="grid h-6 w-8 place-items-center text-muted hover:text-gold-light disabled:opacity-20"><ArrowDown className="h-4 w-4" /></button>
              </div>
              <div className="flex-1">
                <Toggle
                  checked={sec.enabled}
                  label={SECTION_LABELS[sec.id]}
                  description={sec.id === "catalog" && !sec.enabled ? "Atenção: sem o catálogo os links de categoria não mostram produtos." : undefined}
                  onChange={(v) => setS({ ...s, sections: s.sections.map((x) => (x.id === sec.id ? { ...x, enabled: v } : x)) })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {tab === "payment" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Desconto à vista (%)">
            <input type="number" min={0} max={50} className={inputCls} value={s.payment.cashDiscountPercent} onChange={(e) => up("payment", { cashDiscountPercent: Number(e.target.value) })} />
          </Field>
          <Field label="Parcelas sem juros (máximo)">
            <input type="number" min={1} max={12} className={inputCls} value={s.payment.maxInstallments} onChange={(e) => up("payment", { maxInstallments: Number(e.target.value) })} />
          </Field>
          <Field label="Texto das condições" className="sm:col-span-2">
            <input className={inputCls} value={s.payment.text} onChange={(e) => up("payment", { text: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Button type="button" variant="danger" onClick={() => setResetAll(true)}><RotateCcw className="h-4 w-4" /> Restaurar catálogo original da demonstração</Button>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/90 px-4 py-3 backdrop-blur-xl lg:left-[272px]">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {data.draft && <Button variant="ghost" onClick={() => setDiscard(true)} className="mr-auto">Descartar rascunho</Button>}
          <Button variant="ghost" onClick={saveDraft} busy={busy} disabled={!dirty}><Save className="h-4 w-4" /> Salvar rascunho</Button>
          <Button variant="outline" onClick={openPreview}><Eye className="h-4 w-4" /> Visualizar alterações</Button>
          <Button onClick={publish} disabled={!data.draft && !dirty}><Rocket className="h-4 w-4" /> Publicar alterações</Button>
        </div>
      </div>

      {preview && <PreviewModal onClose={() => setPreview(false)} onPublish={async () => { await publish(); setPreview(false); }} />}
      {discard && (
        <Confirm title="Descartar rascunho?" text="As alterações não publicadas serão perdidas. A vitrine pública continua como está." confirmLabel="Descartar" danger
          onClose={() => setDiscard(false)} onConfirm={async () => { await run(() => repo.discardDraft(), "Rascunho descartado."); setDiscard(false); }} />
      )}
      {resetAll && (
        <Confirm title="Restaurar catálogo original?" danger confirmLabel="Restaurar"
          text="Produtos, categorias, promoções e aparência voltam ao estado original da demonstração. Usuários e senhas são mantidos. Não dá para desfazer."
          onClose={() => setResetAll(false)} onConfirm={async () => { await run(() => repo.resetDemo(), "Catálogo restaurado."); setResetAll(false); }} />
      )}
    </div>
  );
}

function PreviewModal({ onClose, onPublish }: { onClose: () => void; onPublish: () => void }) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const src = useMemo(() => homeUrl("?preview=1"), []);
  return (
    <Modal title="Pré-visualização" onClose={onClose} wide>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full border border-line p-1">
          <button type="button" onClick={() => setDevice("mobile")} className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] ${device === "mobile" ? "bg-gold text-ink" : "text-muted"}`}><Smartphone className="h-4 w-4" /> Celular</button>
          <button type="button" onClick={() => setDevice("desktop")} className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] ${device === "desktop" ? "bg-gold text-ink" : "text-muted"}`}><Monitor className="h-4 w-4" /> Computador</button>
        </div>
        <Button onClick={onPublish}><Rocket className="h-4 w-4" /> Publicar</Button>
      </div>
      <div className="grid place-items-center rounded-xl bg-black/40 p-3">
        <div className={device === "mobile" ? "h-[640px] w-full max-w-[360px] overflow-hidden rounded-[28px] border-[6px] border-[#222]" : "h-[560px] w-full overflow-hidden rounded-lg border border-line"}>
          <iframe title="Pré-visualização da vitrine" src={src} className={device === "mobile" ? "h-full w-full" : "h-[140%] w-[140%] origin-top-left scale-[0.715]"} />
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">É assim que a vitrine fica depois de publicar. A versão pública só muda quando você clicar em Publicar.</p>
    </Modal>
  );
}
