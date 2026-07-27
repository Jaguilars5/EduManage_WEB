import { KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { authService } from "./auth.service";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { uid = "", token = "" } = useParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setIsLoading(true);
    try {
      const responseMessage = await authService.confirmPasswordReset({
        uid,
        token,
        new_password: newPassword,
      });
      setMessage(responseMessage);
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la contraseña.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-linear-to-br from-surface-secondary to-slate-200 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border-soft bg-surface/80 p-6 shadow-xl backdrop-blur-md sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto w-fit rounded-2xl bg-primary p-3 text-primary-fg shadow-md">
            <KeyRound className="size-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
            Recuperar contraseña
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Crea una nueva contraseña para volver a ingresar.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label
              className="text-sm font-medium text-text-secondary"
              htmlFor="newPassword"
            >
              Nueva contraseña
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text transition placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
              disabled={isLoading}
              id="newPassword"
              placeholder="Nueva contraseña"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label
              className="text-sm font-medium text-text-secondary"
              htmlFor="confirmPassword"
            >
              Confirmar contraseña
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text transition placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
              disabled={isLoading}
              id="confirmPassword"
              placeholder="Confirmar contraseña"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg border border-info/30 bg-info-bg px-3 py-2 text-sm font-semibold text-info">
              {message}
            </p>
          )}

          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <KeyRound className="size-4" />
            )}
            {isLoading ? "Guardando..." : "Guardar contraseña"}
          </button>
        </form>

        <Link
          className="mt-4 block text-center text-sm font-semibold text-primary hover:text-primary-hover hover:underline"
          to="/login"
        >
          Volver al inicio de sesión
        </Link>
      </div>
    </main>
  );
}
