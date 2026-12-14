"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import Image from "next/image";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ImagePlus, Loader2, Star, Trash2, X, XCircle } from "lucide-react";
import { asset } from "@/lib/asset";

/* ───────────── Toasts ───────────── */
type Toast = { id: number; kind: "ok" | "error"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-rise pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur ${
              t.kind === "ok" ? "border-gold/40 bg-ink-2/95 text-text" : "border-red-500/40 bg-[#1a0b0b]/95 text-red-100"
            }`}
          >
            {t.kind === "ok" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/** Executa uma ação assíncrona mostrando sucesso/erro. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async <T,>(fn: () => Promise<T>, okText?: string): Promise<T | undefined> => {
      setBusy(true);
      try {
        const r = await fn();
        if (okText) toast("ok", okText);
        return r;
      } catch (e) {
        toast("error", e instanceof Error ? e.message : "Algo deu errado. Tente de novo.");
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );
  return { run, busy };
}

/* ───────────── Formulário ───────────── */
export const inputCls =
  "h-12 w-full rounded-lg border border-line bg-ink px-3.5 text-[16px] text-text outline-none transition placeholder:text-muted/60 focus:border-gold/70 focus:ring-2 focus:ring-gold/15";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-muted/80">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-line bg-ink px-4 py-3 text-left transition hover:border-gold/40"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-gold" : "bg-line"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-ink transition-all ${checked ? "left-6" : "left-1"}`} />
      </span>
    </button>
  );
}

export function Button({
  children, variant = "gold", busy, className = "", ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "gold" | "ghost" | "danger" | "outline"; busy?: boolean }) {
  const styles = {
    gold: "btn-gold font-bold",
    outline: "border border-gold/50 text-gold-light hover:bg-gold/5 font-semibold",
    ghost: "border border-line text-text hover:border-gold/50 font-semibold",
    danger: "border border-red-500/40 text-red-300 hover:bg-red-500/10 font-semibold",
  }[variant];
  return (
    <button
      {...rest}
      disabled={busy || rest.disabled}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] transition disabled:opacity-50 ${styles} ${className}`}
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/* ───────────── Modal / Confirmação ───────────── */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Fechar" className="animate-fade absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className={`animate-sheet relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-gold/25 bg-ink-2 sm:rounded-2xl ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-2xl">{title}</h2>
          <button type="button" aria-label="Fechar" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-gold/60">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({
  title, text, confirmLabel = "Confirmar", danger, onConfirm, onClose, children,
}: { title: string; text: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onClose: () => void; children?: React.ReactNode }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="flex gap-3">
        <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${danger ? "text-red-400" : "text-gold"}`} />
        <p className="text-sm leading-relaxed text-muted">{text}</p>
      </div>
      {children}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant={danger ? "danger" : "gold"} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/* ───────────── Upload de imagens ───────────── */
async function fileToDataUrl(file: File, max = 1100): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Envie apenas imagens (JPG, PNG ou WEBP).");
  if (file.size > 15 * 1024 * 1024) throw new Error("Imagem muito grande (máximo 15 MB).");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new window.Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Não foi possível ler esta imagem."));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageUploader({ images, onChange, max = 8, single }: { images: string[]; onChange: (imgs: string[]) => void; max?: number; single?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const limit = single ? 1 : max;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setLoading(true);
    try {
      const out: string[] = [];
      for (const f of Array.from(files).slice(0, limit)) out.push(await fileToDataUrl(f));
      onChange(single ? out.slice(0, 1) : [...images, ...out].slice(0, limit));
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Falha no envio da imagem.");
    } finally {
      setLoading(false);
      if (ref.current) ref.current.value = "";
    }
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const n = [...images];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div>
      <div className={single ? "grid grid-cols-1" : "grid grid-cols-3 gap-2 sm:grid-cols-4"}>
        {images.map((src, i) => (
          <div key={i + src.slice(-24)} className={`group relative aspect-[4/5] overflow-hidden rounded-lg border ${i === 0 && !single ? "border-gold" : "border-line"} bg-ink`}>
            <Image src={asset(src)} alt="" fill sizes="160px" className="object-cover" />
            {i === 0 && !single && (
              <span className="absolute left-1.5 top-1.5 rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold uppercase text-ink">Principal</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/90 to-transparent p-1.5 pt-6">
              {!single && (
                <div className="flex gap-1">
                  <IconBtn label="Mover para a esquerda" onClick={() => move(i, -1)}><ArrowLeft className="h-3.5 w-3.5" /></IconBtn>
                  <IconBtn label="Mover para a direita" onClick={() => move(i, 1)}><ArrowRight className="h-3.5 w-3.5" /></IconBtn>
                  {i !== 0 && <IconBtn label="Definir como principal" onClick={() => onChange([src, ...images.filter((_, k) => k !== i)])}><Star className="h-3.5 w-3.5" /></IconBtn>}
                </div>
              )}
              <IconBtn label="Remover foto" onClick={() => onChange(images.filter((_, k) => k !== i))}><Trash2 className="h-3.5 w-3.5 text-red-300" /></IconBtn>
            </div>
          </div>
        ))}
        {images.length < limit && (
          <button
            type="button"
            onClick={() => ref.current?.click()}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gold/40 text-gold-light transition hover:bg-gold/5"
          >
            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
            <span className="px-2 text-center text-[11px] font-semibold">{single ? "Enviar imagem" : "Adicionar fotos"}</span>
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple={!single} className="hidden" onChange={(e) => add(e.target.files)} />
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white hover:bg-black">
      {children}
    </button>
  );
}

export const money = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const parseMoney = (s: string): number | null => {
  const t = s.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return isNaN(n) ? null : Math.round(n * 100) / 100;
};

export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
