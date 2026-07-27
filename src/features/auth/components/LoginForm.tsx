import { useState } from "react";
import { createPortal } from "react-dom";

import { KeyRound, Loader2, LogIn, X } from "lucide-react";

import { checkboxClassname, inputClassname } from "@app/styles/styles";
import { CustomCheckbox, CustomInput } from "@shared/components/Form";

import { useAuthForm } from "../auth.controller";
import { authService } from "../auth.service";

interface FormValues {
  username: string;
  password: string;
  rememberMe: boolean;
}

const getFieldError = (
  errors: Record<string, string>,
  touched: Record<string, boolean>,
  field: keyof FormValues,
): string | undefined =>
  touched[field] && errors[field] ? String(errors[field]) : undefined;

export const LoginForm = () => {
  const { formik, isLoading, authError } = useAuthForm();
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState(false);
  const [recoveryIdentifier, setRecoveryIdentifier] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [isRecoveryLoading, setIsRecoveryLoading] = useState(false);

  const closeRecoveryModal = () => {
    if (isRecoveryLoading) return;
    setIsRecoveryModalOpen(false);
  };

  const handlePasswordResetRequest = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setRecoveryMessage(null);
    setRecoveryError(null);

    const identifier = recoveryIdentifier.trim();
    if (!identifier) {
      setRecoveryError("Ingresa tu usuario o correo registrado.");
      return;
    }

    setIsRecoveryLoading(true);
    try {
      const message = await authService.requestPasswordReset({ identifier });
      setRecoveryMessage(message);
    } catch (err) {
      setRecoveryError(
        err instanceof Error
          ? err.message
          : "No se pudo solicitar la recuperación.",
      );
    } finally {
      setIsRecoveryLoading(false);
    }
  };

  const recoveryModal =
    isRecoveryModalOpen && typeof document !== "undefined" ? (
      <div
        aria-labelledby="password-recovery-title"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center px-4"
        role="dialog"
      >
        <button
          aria-label="Cerrar recuperación de contraseña"
          className="absolute inset-0 bg-black/40"
          disabled={isRecoveryLoading}
          type="button"
          onClick={closeRecoveryModal}
        />
        <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-info-bg text-info">
                <KeyRound className="size-5" />
              </span>
              <div>
                <h3
                  className="text-lg font-semibold text-text"
                  id="password-recovery-title"
                >
                  Recuperar contraseña
                </h3>
                <p className="text-sm text-text-secondary">
                  Recibe un enlace en tu correo registrado.
                </p>
              </div>
            </div>
            <button
              className="rounded-lg p-1.5 text-text-muted transition hover:bg-muted hover:text-text-secondary disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isRecoveryLoading}
              type="button"
              onClick={closeRecoveryModal}
            >
              <X className="size-5" />
            </button>
          </div>

          <form className="space-y-4 p-5" onSubmit={handlePasswordResetRequest}>
            <CustomInput
              label="Usuario o correo"
              id="recoveryIdentifier"
              name="recoveryIdentifier"
              type="text"
              placeholder="usuario@correo.com"
              autoComplete="username"
              disabled={isRecoveryLoading}
              value={recoveryIdentifier}
              className={{ ...inputClassname }}
              onChange={(event) => setRecoveryIdentifier(event.target.value)}
            />
            {recoveryMessage && (
              <p className="rounded-lg border border-info/30 bg-info-bg px-3 py-2 text-sm font-medium text-info">
                {recoveryMessage}
              </p>
            )}
            {recoveryError && (
              <p className="rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm font-semibold text-danger">
                {recoveryError}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
              <button
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isRecoveryLoading}
                type="button"
                onClick={closeRecoveryModal}
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isRecoveryLoading}
                type="submit"
              >
                {isRecoveryLoading && <Loader2 className="size-4 animate-spin" />}
                Enviar enlace
              </button>
            </div>
          </form>
        </div>
      </div>
    ) : null;

  return (
    <>
      <form className="space-y-4" onSubmit={formik.handleSubmit}>
        <div className="space-y-1.5">
          <CustomInput
            label="Usuario"
            id="username"
            name="username"
            type="text"
            placeholder="admin"
            autoComplete="username"
            disabled={isLoading}
            value={formik.values.username}
            className={{ ...inputClassname }}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            aria-invalid={!!(formik.touched.username && formik.errors.username)}
            error={getFieldError(formik.errors, formik.touched, "username")}
          />
        </div>
        <div className="space-y-1.5">
          <CustomInput
            label="Contraseña"
            id="password"
            name="password"
            type="password"
            placeholder="********"
            autoComplete="current-password"
            disabled={isLoading}
            value={formik.values.password}
            className={{ ...inputClassname }}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={getFieldError(formik.errors, formik.touched, "password")}
            aria-invalid={!!(formik.touched.password && formik.errors.password)}
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CustomCheckbox
            checked={formik.values.rememberMe}
            className={checkboxClassname}
            disabled={isLoading}
            id="rememberMe"
            label="Recordarme"
            name="rememberMe"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
          />
          <button
            className="text-left text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline sm:text-right"
            type="button"
            onClick={() => setIsRecoveryModalOpen(true)}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>
        {authError && (
          <p className="rounded-lg bg-danger-bg border border-danger/30 px-3 py-2 text-sm font-semibold text-danger">
            {authError}
          </p>
        )}
        <button
          className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-fg rounded-lg text-sm font-bold px-4 py-2.5 transition hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogIn className="size-4" />
          )}
          {isLoading ? "Iniciando sesion..." : "Iniciar sesion"}
        </button>
      </form>

      {recoveryModal ? createPortal(recoveryModal, document.body) : null}
    </>
  );
};
