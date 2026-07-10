import { memo } from "react";

const INPUT_VARIANTS = [
  {
    label: "Default",
    className:
      "border-border bg-surface text-text focus:border-primary focus:ring-1 focus:ring-primary",
  },
  {
    label: "Error",
    className:
      "border-danger bg-surface text-text focus:border-danger focus:ring-1 focus:ring-danger",
  },
  {
    label: "Success",
    className:
      "border-success bg-surface text-text focus:border-success focus:ring-1 focus:ring-success",
  },
  {
    label: "Disabled",
    className: "border-border bg-muted text-text-muted cursor-not-allowed",
  },
] as const;

const INPUT_TYPES = ["text", "password", "email"] as const;

export const InputShowcase = memo(function InputShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Inputs</h2>
      <div className="space-y-8">
        {INPUT_TYPES.map((type) => (
          <div key={type}>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              {type}
            </h3>
            <div className="space-y-3">
              {INPUT_VARIANTS.map((variant) => (
                <div key={variant.label}>
                  <span className="block text-xs text-text-muted mb-1">
                    {variant.label}
                  </span>
                  <input
                    type={type}
                    className={`block w-full max-w-xs rounded-lg border px-3 py-2 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:outline-none ${variant.className}`}
                    placeholder="Placeholder text"
                    disabled={variant.label === "Disabled"}
                    aria-label={`${type} input ${variant.label}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Con icono y error
          </h3>
          <div className="max-w-xs">
            <label
              className="block text-sm font-medium text-text mb-1.5"
              htmlFor="input-error"
            >
              Email
            </label>
            <div className="relative">
              <input
                id="input-error"
                type="email"
                className="block w-full rounded-lg border border-danger bg-surface px-3 py-2 pr-10 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:border-danger focus:ring-1 focus:ring-danger focus:outline-none"
                placeholder="correo@ejemplo.com"
                defaultValue="invalid-email"
                aria-invalid="true"
                aria-describedby="input-error-msg"
              />
            </div>
            <p id="input-error-msg" className="mt-1 text-xs text-danger">
              Ingrese un correo electronico valido
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
