import { KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { apiClient, getApiErrorMessage } from "@shared/services/api.client";

import { selectAuthUser, sessionExpired, userUpdated } from "./auth.slice";

export default function ForceChangePasswordPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  if (!user) {
    navigate("/login", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPasswordErrors([]);
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (newPassword.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres");
      return;
    }
    setIsLoading(true);
    try {
      await apiClient.post(`/api/iam/users/${user.id}/change-password/`, {
        new_password: newPassword,
      });
      dispatch(userUpdated({ ...user, must_change_password: false }));
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const axiosError = err as {
        response?: {
          data?: { password_errors?: string[]; msg?: string };
          status?: number;
        };
      };
      if (axiosError.response?.data?.password_errors)
        setPasswordErrors(axiosError.response.data.password_errors);
      else if (axiosError.response?.status === 401) {
        dispatch(sessionExpired());
        navigate("/login", { replace: true });
      } else setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-linear-to-br from-surface-secondary to-slate-200 p-4">
      <div className="w-full max-w-md bg-surface/80 backdrop-blur-md rounded-2xl shadow-xl border border-border-soft p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto bg-warning text-white rounded-2xl p-3 w-fit shadow-md">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
            Cambio de Contrasena Obligatorio
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Por seguridad, debes cambiar tu contrasena antes de continuar.
          </p>
        </div>
        <div className="mb-6 rounded-lg bg-info-bg border border-info/30 px-4 py-3 text-sm text-info">
          <p className="font-medium">
            Usuario: <span className="font-bold">{user.username}</span>
          </p>
          {user.dni && (
            <p className="mt-1">
              Tu contrasena actual es tu numero de documento:{" "}
              <span className="font-mono font-bold">{user.dni}</span>
            </p>
          )}
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label
              htmlFor="newPassword"
              className="text-sm font-medium text-text-secondary"
            >
              Nueva Contrasena
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-text-muted" />
              <input
                id="newPassword"
                type="password"
                placeholder="Nueva contrasena"
                autoComplete="new-password"
                disabled={isLoading}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition disabled:opacity-60"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="text-sm font-medium text-text-secondary"
            >
              Confirmar Contrasena
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-text-muted" />
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirmar contrasena"
                autoComplete="new-password"
                disabled={isLoading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition disabled:opacity-60"
              />
            </div>
          </div>
          {error && (
            <p className="rounded-lg bg-danger-bg border border-danger/30 px-3 py-2 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          {passwordErrors.length > 0 && (
            <div className="rounded-lg bg-danger-bg border border-danger/30 px-3 py-2 text-sm text-danger">
              <p className="font-semibold mb-1">
                La contrasena no cumple los requisitos:
              </p>
              <ul className="list-disc list-inside space-y-0.5">
                {passwordErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-lg bg-warning-bg border border-warning/30 px-3 py-2 text-xs text-warning">
            <p className="font-medium">Requisitos minimos:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5">
              <li>Minimo 12 caracteres</li>
              <li>No puede ser una contrasena comun</li>
              <li>No puede ser solo numeros</li>
              <li>No puede ser similar a tus datos personales</li>
            </ul>
          </div>
          <button
            className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-fg rounded-lg text-sm font-bold px-4 py-2.5 transition hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <KeyRound className="size-4" />
            )}
            {isLoading ? "Cambiando contrasena..." : "Cambiar Contrasena"}
          </button>
        </form>
      </div>
    </main>
  );
}
