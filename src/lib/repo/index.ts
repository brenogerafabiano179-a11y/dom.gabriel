import { demoRepository } from "./demo";
import type { Repository } from "./types";

/**
 * Hoje: modo demonstração (dados no navegador).
 * Quando o banco for contratado: implementar `supabaseRepository` (mesmo contrato, ver
 * /supabase/schema.sql e /docs/ATIVAR-SUPABASE.md) e trocar aqui conforme NEXT_PUBLIC_DATA_MODE.
 */
export const repo: Repository = demoRepository;
export * from "./types";
