import { memo } from "react";

const SELECT_STATES = [
  { label: "Default", className: "border-border bg-surface text-text" },
  { label: "Error", className: "border-danger bg-surface text-text" },
  {
    label: "Disabled",
    className: "border-border bg-muted text-text-muted cursor-not-allowed",
  },
] as const;

const OPTIONS = [
  { value: "", label: "Seleccione una opcion" },
  { value: "1", label: "Opcion 1" },
  { value: "2", label: "Opcion 2" },
  { value: "3", label: "Opcion 3" },
];

export const SelectShowcase = memo(function SelectShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Selects</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Single Select
          </h3>
          <div className="space-y-4">
            {SELECT_STATES.map((state) => (
              <div key={state.label} className="max-w-xs">
                <span className="block text-xs text-text-muted mb-1">
                  {state.label}
                </span>
                <select
                  className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none ${state.className}`}
                  disabled={state.label === "Disabled"}
                  aria-label={`select ${state.label}`}
                >
                  {OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Multi Select (placeholder)
          </h3>
          <div className="max-w-xs p-4 rounded-lg border border-border bg-surface">
            <p className="text-sm text-text-secondary">
              El componente CustomMultiSelect se implementa como dropdown
              personalizado con checkboxes. Ver implementacion en{" "}
              <code className="text-xs bg-muted px-1 rounded font-mono">
                CustomMultiSelect/
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
