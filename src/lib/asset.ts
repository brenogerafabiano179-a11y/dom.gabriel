/**
 * Resolve caminhos de /public ("/images/x.jpg") a partir da raiz real do site,
 * para funcionar também quando a vitrine é servida dentro de uma subpasta.
 * data: e URLs completas passam direto.
 */
let root: string | null = null;

function siteRoot() {
  if (root) return root;
  if (typeof document === "undefined") return "/";
  const s = Array.from(document.scripts).find((x) => /\/static\/chunks\/webpack-/.test(x.src));
  root = s ? s.src.split(/(?:_next|nx)\/static\//)[0] : "/";
  return root;
}

export function asset(p?: string | null) {
  if (!p) return "";
  if (!p.startsWith("/") || p.startsWith("//")) return p;
  if (typeof document === "undefined") return p;
  return siteRoot() + p.slice(1);
}

/** Endereço da vitrine pública (a partir de qualquer página), com sufixo opcional: "?preview=1", "#bermudas". */
export function homeUrl(suffix = "") {
  if (typeof window === "undefined") return "/" + suffix;
  const r = siteRoot();
  const base = window.location.pathname.endsWith(".html") ? r + "index.html" : r;
  return base + suffix;
}

/** Endereço do painel administrativo. */
export function adminUrl() {
  if (typeof window === "undefined") return "/admin/";
  return siteRoot() + (window.location.pathname.endsWith(".html") ? "admin/index.html" : "admin/");
}
