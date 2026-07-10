import { memo } from "react";

import type { AlertVariant } from "@app/styles/design-tokens";

const ALERT_VARIANTS: {
  variant: AlertVariant;
  className: string;
  borderClass: string;
  icon: string;
  iconClass: string;
}[] = [
  {
    variant: "success",
    className: "bg-success-bg",
    borderClass: "border-success/30",
    icon: "✓",
    iconClass: "text-success",
  },
  {
    variant: "error",
    className: "bg-danger-bg",
    borderClass: "border-danger/30",
    icon: "!",
    iconClass: "text-danger",
  },
  {
    variant: "warning",
    className: "bg-warning-bg",
    borderClass: "border-warning/30",
    icon: "!",
    iconClass: "text-warning",
  },
  {
    variant: "info",
    className: "bg-info-bg",
    borderClass: "border-info/30",
    icon: "i",
    iconClass: "text-info",
  },
];

const TOAST_VARIANTS: {
  variant: string;
  className: string;
  icon: string;
  iconClass: string;
}[] = [
  {
    variant: "success",
    className: "bg-success text-white",
    icon: "✓",
    iconClass: "text-white",
  },
  {
    variant: "error",
    className: "bg-danger text-white",
    icon: "!",
    iconClass: "text-white",
  },
  {
    variant: "warning",
    className: "bg-warning text-white",
    icon: "!",
    iconClass: "text-white",
  },
  {
    variant: "info",
    className: "bg-info text-white",
    icon: "i",
    iconClass: "text-white",
  },
];

export const AlertShowcase = memo(function AlertShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Alerts / Toasts</h2>

      <div className="space-y-8">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Alerts
          </h3>
          <div className="space-y-3">
            {ALERT_VARIANTS.map(
              ({ variant, className, borderClass, icon, iconClass }) => (
                <div
                  key={variant}
                  className={`flex items-start gap-3 rounded-lg border-l-4 p-4 ${className} ${borderClass}`}
                  role="alert"
                >
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${iconClass}`}
                  >
                    {icon}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-text capitalize">
                      {variant}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      Este es un mensaje de alerta de tipo {variant}.
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Toasts
          </h3>
          <div className="space-y-3">
            {TOAST_VARIANTS.map(({ variant, className, icon, iconClass }) => (
              <div
                key={variant}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${className}`}
                role="alert"
                aria-live="polite"
              >
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${iconClass}`}
                >
                  {icon}
                </span>
                <p className="text-sm font-medium text-white flex-1">
                  {variant === "success" && "Operacion exitosa"}
                  {variant === "error" && "Error al procesar la solicitud"}
                  {variant === "warning" && "Advertencia: revise los datos"}
                  {variant === "info" && "Informacion actualizada"}
                </p>
                <button
                  className="text-white/80 hover:text-white text-sm"
                  aria-label="Cerrar"
                >
                  x
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
