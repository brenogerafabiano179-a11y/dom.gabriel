import type { StoreSettings } from "@/types/catalog";

/** Aplica as cores personalizadas da loja como variáveis CSS (o Tailwind lê essas variáveis). */
export function applyTheme(theme: StoreSettings["theme"], el: HTMLElement = document.documentElement) {
  const a = theme.accent || "#d4af37";
  const b = theme.background || "#0a0a0a";
  const vars: Record<string, string> = {
    "--color-gold": a,
    "--color-gold-light": `color-mix(in srgb, ${a} 55%, #fff)`,
    "--color-gold-dark": `color-mix(in srgb, ${a} 68%, #000)`,
    "--color-ink": b,
    "--color-ink-2": `color-mix(in srgb, ${b} 94%, #fff)`,
    "--color-card": `color-mix(in srgb, ${b} 89%, #fff)`,
    "--color-line": `color-mix(in srgb, ${b} 80%, #fff)`,
  };
  const isDefault = a.toLowerCase() === "#d4af37" && b.toLowerCase() === "#0a0a0a";
  Object.entries(vars).forEach(([k, v]) => (isDefault ? el.style.removeProperty(k) : el.style.setProperty(k, v)));
  if (!isDefault) document.body.style.background = b;
}
