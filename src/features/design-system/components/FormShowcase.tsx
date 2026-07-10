import { memo } from "react";

export const FormShowcase = memo(function FormShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Formulario completo</h2>
      <div className="max-w-xl rounded-lg border border-border bg-surface p-6 shadow-sm">
        <form onSubmit={(e) => e.preventDefault()} noValidate>
          <div className="space-y-5">
            <div>
              <label
                className="block text-sm font-medium text-text mb-1.5"
                htmlFor="form-name"
              >
                Nombre completo
              </label>
              <input
                id="form-name"
                type="text"
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="Ingrese su nombre"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-text mb-1.5"
                htmlFor="form-email"
              >
                Correo electronico
              </label>
              <input
                id="form-email"
                type="email"
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="correo@ejemplo.com"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-text mb-1.5"
                htmlFor="form-role"
              >
                Rol
              </label>
              <select
                id="form-role"
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="">Seleccione un rol</option>
                <option value="teacher">Docente</option>
                <option value="director">Director</option>
                <option value="student">Estudiante</option>
              </select>
            </div>
            <div>
              <label
                className="block text-sm font-medium text-text mb-1.5"
                htmlFor="form-bio"
              >
                Biografia
              </label>
              <textarea
                id="form-bio"
                rows={3}
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="Escriba una breve descripcion"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="form-terms"
                type="checkbox"
                className="size-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label
                htmlFor="form-terms"
                className="text-sm text-text cursor-pointer"
              >
                Acepto los terminos y condiciones
              </label>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="reset"
              className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Limpiar
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </section>
  );
});
