import { memo } from "react";

const TEXTAREA_VARIANTS = [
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
    label: "Disabled",
    className: "border-border bg-muted text-text-muted cursor-not-allowed",
  },
] as const;

export const TextareaShowcase = memo(function TextareaShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Textarea</h2>
      <div className="space-y-4">
        {TEXTAREA_VARIANTS.map((variant) => (
          <div key={variant.label} className="max-w-md">
            <span className="block text-xs text-text-muted mb-1">
              {variant.label}
            </span>
            <textarea
              className={`block w-full rounded-lg border px-3 py-2 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:outline-none ${variant.className}`}
              rows={3}
              placeholder="Escriba su texto aqui..."
              disabled={variant.label === "Disabled"}
              aria-label={`textarea ${variant.label}`}
            />
          </div>
        ))}
      </div>
    </section>
  );
});
