import { memo } from "react";

import { SPACING } from "@app/styles/design-tokens";

const SPACING_ENTRIES = Object.entries(SPACING);

export const SpacingTokens = memo(function SpacingTokens() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-1">Spacing</h2>
      <p className="text-sm text-text-secondary mb-6">
        Escala de espaciado del sistema
      </p>
      <div className="space-y-3">
        {SPACING_ENTRIES.map(([token, value]) => {
          const pxValue = parseInt(value, 10);
          return (
            <div key={token} className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-xs font-semibold text-text-secondary font-mono">
                {token}
              </span>
              <span className="w-16 shrink-0 text-xs text-text-muted font-mono">
                {value}
              </span>
              <div
                className="h-4 rounded bg-primary-soft border border-primary/20"
                style={{ width: `${pxValue}px` }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
});
