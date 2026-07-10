import { memo } from "react";

const TYPOGRAPHY_STYLES = [
  {
    label: "Display",
    size: "2rem (32px)",
    weight: "800",
    className: "text-[2rem] font-extrabold leading-[1.2]",
  },
  {
    label: "H1",
    size: "1.5rem (24px)",
    weight: "800",
    className: "text-2xl font-extrabold leading-[1.3]",
  },
  {
    label: "H2",
    size: "1.25rem (20px)",
    weight: "700",
    className: "text-xl font-bold leading-[1.3]",
  },
  {
    label: "H3",
    size: "1.125rem (18px)",
    weight: "600",
    className: "text-lg font-semibold leading-[1.4]",
  },
  {
    label: "Body",
    size: "1rem (16px)",
    weight: "400",
    className: "text-base font-normal leading-[1.5]",
  },
  {
    label: "Body Small",
    size: "0.875rem (14px)",
    weight: "400",
    className: "text-sm font-normal leading-[1.5]",
  },
  {
    label: "Label",
    size: "0.875rem (14px)",
    weight: "500",
    className: "text-sm font-medium leading-[1.4]",
  },
  {
    label: "Caption",
    size: "0.75rem (12px)",
    weight: "600",
    className: "text-xs font-semibold leading-[1.3]",
  },
  {
    label: "Mono",
    size: "0.875rem (14px)",
    weight: "400",
    className: "text-sm font-mono leading-[1.5]",
  },
] as const;

export const TypographyTokens = memo(function TypographyTokens() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-1">Tipografia</h2>
      <p className="text-sm text-text-secondary mb-6">
        Jerarquia tipografica del sistema
      </p>
      <div className="space-y-4">
        {TYPOGRAPHY_STYLES.map((style) => (
          <div
            key={style.label}
            className="flex items-baseline gap-4 p-3 rounded-lg border border-border"
          >
            <span className="w-24 shrink-0 text-xs font-semibold text-text-secondary uppercase">
              {style.label}
            </span>
            <span className={`${style.className} text-text flex-1`}>
              The quick brown fox jumps over the lazy dog
            </span>
            <span className="text-xs text-text-muted font-mono shrink-0 text-right w-32">
              {style.size} / {style.weight}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
});
