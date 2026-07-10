import { useFormik } from "formik";
import { X } from "lucide-react";

import { inputClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomInput } from "@shared/components/Form";

import { activityTypeSchema } from "../activity-types.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  ActivityTypeFormValues,
  ActivityTypeT,
} from "../activity-types.types";

const getFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    code: "Codigo",
    name: "Nombre",
    description: "Descripcion",
    non_field_errors: "Error general",
  };
  return labels[field] || field;
};

interface ActivityTypesFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingActivityType: ActivityTypeT | null;
  onSubmit: (values: ActivityTypeFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}

export const ActivityTypesFormModal: React.FC<ActivityTypesFormModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  editingActivityType,
  onSubmit,
  submitErrors,
}) => {
  const getInitialValues = (): ActivityTypeFormValues => {
    if (editingActivityType) {
      return {
        code: editingActivityType.code,
        name: editingActivityType.name,
        description: editingActivityType.description ?? "",
      };
    }
    return { code: "", name: "", description: "" };
  };

  const formik = useFormik<ActivityTypeFormValues>({
    initialValues: getInitialValues(),
    validationSchema: activityTypeSchema,
    onSubmit,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {isEdit ? "Editar" : "Nuevo"} Tipo de Actividad
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Configure el tipo de actividad academica
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-muted hover:text-text-secondary"
          >
            <X className="size-5" />
          </button>
        </div>

        {(submitErrors.general.length > 0 ||
          Object.keys(submitErrors.validation).length > 0) && (
          <ErrorsInForm
            submitErrors={submitErrors}
            getFieldLabel={getFieldLabel}
          />
        )}

        <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
          <CustomInput
            label="Codigo"
            name="code"
            placeholder="Ej: TAL, TAR, INV..."
            value={formik.values.code}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={formik.touched.code ? formik.errors.code : undefined}
            className={inputClassname}
          />
          <CustomInput
            label="Nombre"
            name="name"
            placeholder="Ej: Taller, Tarea, Investigacion..."
            value={formik.values.name}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={formik.touched.name ? formik.errors.name : undefined}
            className={inputClassname}
          />
          <CustomInput
            label="Descripcion"
            name="description"
            placeholder="Descripcion opcional..."
            value={formik.values.description ?? ""}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={
              formik.touched.description ? formik.errors.description : undefined
            }
            className={inputClassname}
          />
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition hover:bg-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {formik.isSubmitting ? (
                <>
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-primary-fg/30 border-t-primary-fg" />
                  Guardando...
                </>
              ) : (
                "Guardar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
