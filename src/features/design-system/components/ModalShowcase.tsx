import { memo, useCallback, useState } from "react";

const MODAL_SIZES = ["sm", "md", "lg", "xl"] as const;
const MODAL_SIZE_CLASSES: Record<string, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
};

function ModalDemo({ size }: { size: string }) {
  const [open, setOpen] = useState(false);
  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        onClick={onOpen}
        className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        Modal {size}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${size}`}
        >
          <div
            className={`${MODAL_SIZE_CLASSES[size]} w-full mx-4 rounded-xl bg-surface p-6 shadow-modal`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3
                id={`modal-title-${size}`}
                className="text-lg font-bold text-text"
              >
                Modal {size}
              </h3>
              <button
                onClick={onClose}
                className="text-text-muted hover:text-text transition-colors"
                aria-label="Cerrar modal"
              >
                x
              </button>
            </div>
            <p className="text-sm text-text-secondary mb-6">
              Contenido del modal. Este es un ejemplo de modal de tamano {size}.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Cancelar
              </button>
              <button className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export const ModalShowcase = memo(function ModalShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Modales</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Tamanos
          </h3>
          <div className="flex flex-wrap gap-3">
            {MODAL_SIZES.map((size) => (
              <ModalDemo key={size} size={size} />
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Confirmacion de eliminacion
          </h3>
          <div className="max-w-md p-6 rounded-xl border border-danger/30 bg-danger-bg">
            <h4 className="text-base font-bold text-danger mb-2">
              Eliminar registro
            </h4>
            <p className="text-sm text-danger/80 mb-4">
              Esta accion no se puede deshacer. Se eliminaran todos los datos
              asociados.
            </p>
            <div className="flex justify-end gap-3">
              <button className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
                Cancelar
              </button>
              <button className="inline-flex items-center justify-center rounded-md bg-danger px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
