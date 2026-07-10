import { GraduationCap } from "lucide-react";

import { LoginForm } from "./components/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-linear-to-br from-surface-secondary to-border p-4">
      <div className="w-full max-w-md bg-surface/80 backdrop-blur-md rounded-2xl shadow-xl border border-border-soft p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto bg-primary text-primary-fg rounded-2xl p-3 w-fit shadow-md">
            <GraduationCap className="size-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
            EduManage
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Sistema integral de gestion academica
          </p>
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-6">
          Acceso seguro
        </p>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-text-muted">
          Ingresa con tus credenciales institucionales
        </p>
      </div>
    </main>
  );
}
