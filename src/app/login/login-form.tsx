"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (new URLSearchParams(window.location.search).has("error")) setError("A conta não tem uma associação ativa a uma empresa."); }, []);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setError(error.message);
    else { router.replace("/dashboard"); router.refresh(); }
  }
  return <main className="auth-page"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark">S</div><div><strong>SIgo</strong><small>Gestão de alojamento</small></div></div>
    <div className="auth-intro"><span className="eyebrow">ÁREA RESERVADA</span><h1>Bem-vindo de volta</h1><p>Entre na sua conta para gerir as operações da sua empresa.</p></div>
    <form onSubmit={submit} className="auth-form">
      <label>E-mail<div className="auth-input"><Mail size={17} /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@empresa.com" /></div></label>
      <label>Palavra-passe<div className="auth-input"><LockKeyhole size={17} /><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="A sua palavra-passe" /></div></label>
      {error && <div className="notice notice-error">{error}</div>}
      <button className="button button-primary auth-submit" disabled={busy}>{busy ? "A validar..." : "Entrar"} <ArrowRight size={16} /></button>
    </form>
    <p className="auth-foot">Acesso protegido pela autenticação e pelas políticas de segurança do SIgo.</p>
  </div></main>;
}
