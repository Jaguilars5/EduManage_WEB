import { memo } from "react";

import type { ButtonVariant, ComponentState } from "@app/styles/design-tokens";

const BUTTON_VARIANTS: ButtonVariant[] = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "danger",
  "success",
];
const BUTTON_STATES: ComponentState[] = ["default", "disabled", "loading"];
const BUTTON_SIZES = ["sm", "md", "lg"] as const;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover",
  secondary: "bg-muted text-text hover:bg-muted/80",
  outline: "bg-surface text-text border border-border hover:bg-muted",
  ghost: "bg-transparent text-text-secondary hover:bg-muted",
  danger: "bg-danger text-primary-fg hover:bg-danger",
  success: "bg-success text-primary-fg hover:bg-success",
};

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

function ButtonDemo({
  variant,
  state,
  size = "md",
}: {
  variant: ButtonVariant;
  state: ComponentState;
  size?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";
  const variantClass = VARIANT_CLASSES[variant];
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const stateClass =
    state === "disabled" ? "opacity-60 cursor-not-allowed" : "cursor-pointer";

  return (
    <button
      className={`${base} ${variantClass} ${sizeClass} ${stateClass}`}
      disabled={state === "disabled"}
      aria-label={`${variant} button ${state}`}
    >
      {state === "loading" ? "Cargando..." : "Button"}
    </button>
  );
}

export const ButtonShowcase = memo(function ButtonShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Botones</h2>
      <div className="space-y-8">
        {BUTTON_VARIANTS.map((variant) => (
          <div key={variant}>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3 capitalize">
              {variant}
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              {BUTTON_STATES.map((state) => (
                <ButtonDemo key={state} variant={variant} state={state} />
              ))}
              {BUTTON_SIZES.map((size) => (
                <ButtonDemo
                  key={size}
                  variant={variant}
                  state="default"
                  size={size}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});
