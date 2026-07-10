import { memo } from "react";

export const CardPanelShowcase = memo(function CardPanelShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Cards / Paneles</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Default
          </h3>
          <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
            <h4 className="text-base font-bold text-text mb-2">Card Title</h4>
            <p className="text-sm text-text-secondary">
              Contenido de la card con borde y sombra suave. Ideal para paneles
              de informacion.
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Elevated
          </h3>
          <div className="rounded-lg border border-border bg-surface p-6 shadow-lg">
            <h4 className="text-base font-bold text-text mb-2">
              Card Elevated
            </h4>
            <p className="text-sm text-text-secondary">
              Card con sombra elevada para destacar contenido importante.
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Con Header Actions
          </h3>
          <div className="rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h4 className="text-base font-bold text-text">Header</h4>
              <button className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg transition-colors hover:bg-primary-hover">
                Accion
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm text-text-secondary">
                Card con header que incluye acciones.
              </p>
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Bordered
          </h3>
          <div className="rounded-lg border-2 border-primary/20 bg-primary-soft/50 p-6">
            <h4 className="text-base font-bold text-primary mb-2">
              Card Destacada
            </h4>
            <p className="text-sm text-primary/80">
              Card con borde primary para destacar informacion importante.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
