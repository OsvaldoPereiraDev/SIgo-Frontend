import { Suspense } from "react";
import LoginForm from "./login-form";

export default function LoginPage() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-card">A carregar autenticação...</div></main>}><LoginForm /></Suspense>;
}
