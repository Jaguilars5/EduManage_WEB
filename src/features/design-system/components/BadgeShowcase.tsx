import { memo } from "react";

import type { BadgeVariant } from "@app/styles/design-tokens";

const BADGE_VARIANTS: { variant: BadgeVariant; className: string }[] = [
  { variant: "primary", className: "bg-primary-soft text-primary" },
  { variant: "success", className: "bg-success-bg text-success" },
  { variant: "warning", className: "bg-warning-bg text-warning" },
  { variant: "danger", className: "bg-danger-bg text-danger" },
  { variant: "info", className: "bg-info-bg text-info" },
  { variant: "neutral", className: "bg-slate-100 text-slate-700" },
  {
    variant: "outline",
    className: "bg-transparent text-slate-600 border border-border",
  },
];

const BADGE_SIZES = [
  { label: "sm", className: "px-1.5 py-0.5 text-[10px]" },
  { label: "md", className: "px-2 py-0.5 text-xs" },
  { label: "lg", className: "px-2.5 py-1 text-sm" },
] as const;

export const BadgeShowcase = memo(function BadgeShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Badges</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Variantes
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            {BADGE_VARIANTS.map(({ variant, className }) => (
              <span
                key={variant}
                className={`inline-flex items-center rounded-full font-semibold ${className} px-2.5 py-0.5 text-xs`}
              >
                {variant}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Tamanos
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            {BADGE_SIZES.map(({ label, className }) => (
              <span
                key={label}
                className={`inline-flex items-center rounded-full font-semibold bg-primary-soft text-primary ${className}`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
