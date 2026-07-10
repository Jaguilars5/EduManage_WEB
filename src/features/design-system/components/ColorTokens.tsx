import { memo } from "react";

import { COLORS } from "@app/styles/design-tokens";

const COLOR_GROUPS = [
  {
    label: "Primary",
    tokens: [
      { name: "primary", value: COLORS.primary.DEFAULT },
      { name: "primary-hover", value: COLORS.primary.hover },
      { name: "primary-soft", value: COLORS.primary.soft },
      { name: "primary-fg", value: COLORS.primary.fg },
    ],
  },
  {
    label: "Semanticos",
    tokens: [
      { name: "success", value: COLORS.success.DEFAULT },
      { name: "success-bg", value: COLORS.success.bg },
      { name: "warning", value: COLORS.warning.DEFAULT },
      { name: "warning-bg", value: COLORS.warning.bg },
      { name: "danger", value: COLORS.danger.DEFAULT },
      { name: "danger-bg", value: COLORS.danger.bg },
      { name: "info", value: COLORS.info.DEFAULT },
      { name: "info-bg", value: COLORS.info.bg },
    ],
  },
  {
    label: "Neutros",
    tokens: [
      { name: "surface", value: COLORS.surface.DEFAULT },
      { name: "surface-secondary", value: COLORS.surface.secondary },
      { name: "border", value: COLORS.border.DEFAULT },
      { name: "border-soft", value: COLORS.border.soft },
      { name: "muted", value: COLORS.muted },
    ],
  },
  {
    label: "Texto",
    tokens: [
      { name: "text", value: COLORS.text.DEFAULT },
      { name: "text-secondary", value: COLORS.text.secondary },
      { name: "text-muted", value: COLORS.text.muted },
    ],
  },
];

function ColorSwatch({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface">
      <div
        className="size-10 rounded-md shadow-sm shrink-0"
        style={{ backgroundColor: value }}
      />
      <div className="min-w-0">
        <p className="text-sm font-medium text-text">{name}</p>
        <p className="text-xs text-text-muted font-mono">{value}</p>
      </div>
    </div>
  );
}

export const ColorTokens = memo(function ColorTokens() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-1">Colores</h2>
      <p className="text-sm text-text-secondary mb-6">
        Tokens de color definidos en{" "}
        <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">
          globals.css
        </code>
      </p>
      <div className="space-y-6">
        {COLOR_GROUPS.map((group) => (
          <div key={group.label}>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              {group.label}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {group.tokens.map((token) => (
                <ColorSwatch
                  key={token.name}
                  name={token.name}
                  value={token.value}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});
