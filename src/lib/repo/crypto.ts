const enc = new TextEncoder();
const toHex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");

export function randomId(prefix = "") {
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return prefix + Array.from(a).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** PBKDF2-SHA256, 120 mil iterações, sal aleatório por usuário. */
export async function hashPassword(password: string, saltHex?: string) {
  const salt = saltHex ?? randomId();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 120_000 },
    key,
    256,
  );
  return { hash: toHex(bits), salt };
}
