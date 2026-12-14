"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import type { PublicUser } from "@/types/catalog";
import { repo } from "@/lib/repo";
import { asset, homeUrl } from "@/lib/asset";
import { defaultSettings } from "@/data/settings";
import { Button, Field, inputCls, useAction } from "./ui";

export function AuthScreen({ mode, onDone }: { mode: "setup" | "login"; onDone: (u: PublicUser) => void }) {
  const [view, setView] = useState<"form" | "forgot">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { run, busy } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (view === "forgot") {
      const msg = await run(() => repo.requestPasswordReset(email));
      if (msg) setInfo(msg);
      return;
    }
    if (mode === "setup" && password !== confirm) return setError("As senhas não conferem.");
    try {
      const u = mode === "setup" ? await repo.setupFirstAdmin({ name, email, password }) : await repo.login(email, password);
      onDone(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    }
  };

  return (
    <div className="grain relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
      <form onSubmit={submit} className="animate-rise relative w-full max-w-sm rounded-2xl border border-gold/25 bg-ink-2/90 p-6 shadow-2xl backdrop-blur sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="relative block h-20 w-20 overflow-hidden rounded-full ring-1 ring-gold/60">
            <Image src={asset(defaultSettings.identity.logo)} alt="Dom Gabriel" fill sizes="80px" className="object-cover" priority />
          </span>
          <h1 className="mt-4 font-serif text-3xl">
            {view === "forgot" ? "Recuperar acesso" : mode === "setup" ? "Primeiro acesso" : "Painel da loja"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {view === "forgot"
              ? "Informe seu e-mail de acesso."
              : mode === "setup"
                ? "Crie o administrador principal da Dom Gabriel."
                : "Entre para gerenciar a vitrine."}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {mode === "setup" && view === "form" && (
            <Field label="Seu nome">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </Field>
          )}
          <Field label="E-mail">
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </Field>
          {view === "form" && (
            <Field label="Senha" hint={mode === "setup" ? "Mínimo de 8 caracteres." : undefined}>
              <div className="relative">
                <input
                  className={`${inputCls} pr-12`}
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === "setup" ? 8 : undefined}
                  autoComplete={mode === "setup" ? "new-password" : "current-password"}
                />
                <button type="button" aria-label={show ? "Ocultar senha" : "Mostrar senha"} onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-muted hover:text-text">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
          )}
          {mode === "setup" && view === "form" && (
            <Field label="Confirme a senha">
              <input className={inputCls} type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
            </Field>
          )}
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
        {info && <p className="mt-4 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-gold-light">{info}</p>}

        <Button type="submit" busy={busy} className="mt-6 h-12 w-full uppercase tracking-[0.14em]">
          {view === "forgot" ? "Enviar instruções" : mode === "setup" ? "Criar e entrar" : "Entrar"}
        </Button>

        {mode === "login" && (
          <button
            type="button"
            onClick={() => { setView(view === "form" ? "forgot" : "form"); setInfo(null); setError(null); }}
            className="mt-4 w-full text-center text-[13px] text-muted hover:text-gold-light"
          >
            {view === "form" ? "Esqueci minha senha" : "Voltar para o login"}
          </button>
        )}
        <a href={homeUrl()} className="mt-3 block text-center text-[12px] text-muted/70 hover:text-text">← Voltar à vitrine</a>
      </form>
    </div>
  );
}
