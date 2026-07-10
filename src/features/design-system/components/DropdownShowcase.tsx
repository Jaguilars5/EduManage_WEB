import { memo } from "react";

export const DropdownShowcase = memo(function DropdownShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Dropdowns</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Default
          </h3>
          <div className="relative inline-block">
            <button className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
              Opciones
              <span className="text-xs">▼</span>
            </button>
            <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-border bg-surface shadow-dropdown z-10">
              <div className="py-1">
                <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  Editar
                </button>
                <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  Duplicar
                </button>
                <hr className="my-1 border-border" />
                <button className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-danger-bg transition-colors">
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
