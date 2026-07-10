import { useFormik } from "formik";
import { X } from "lucide-react";

import { checkboxClassname, inputClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomCheckbox, CustomInput } from "@shared/components/Form";

import { attendanceStatusSchema } from "../attendance-status.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  AttendanceStatusFormValues,
  AttendanceStatusT,
} from "../attendance-status.types";

const getFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    code: "Codigo",
    name: "Nombre",
    description: "Descripcion",
    non_field_errors: "Error general",
  };
  return labels[field] || field;
};

interface AttendanceStatusFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingAttendanceStatus: AttendanceStatusT | null;
  onSubmit: (values: AttendanceStatusFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}

export const AttendanceStatusFormModal: React.FC<
  AttendanceStatusFormModalProps
> = ({
  isOpen,
  onClose,
  isEdit,
  editingAttendanceStatus,
  onSubmit,
  submitErrors,
}) => {
  const getInitialValues = (): AttendanceStatusFormValues => {
    if (editingAttendanceStatus) {
      return {
        code: editingAttendanceStatus.code,
        name: editingAttendanceStatus.name,
        description: editingAttendanceStatus.description,
        is_active: editingAttendanceStatus.is_active,
      };
    }
    return {
      code: "",
      name: "",
      description: "",
      is_active: true,
    };
  };

  const formik = useFormik<AttendanceStatusFormValues>({
    initialValues: getInitialValues(),
    validationSchema: attendanceStatusSchema,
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
              {isEdit ? "Editar Estado" : "Nuevo Estado"}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              {isEdit ? "Actualice los datos" : "Configure un nuevo estado"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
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
            placeholder="P, A, T, J"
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
            placeholder="Presente, Ausente, etc."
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
            placeholder="Descripcion opcional"
            value={formik.values.description}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={
              formik.touched.description ? formik.errors.description : undefined
            }
            className={inputClassname}
          />

          {isEdit && (
            <div className="flex items-end pb-1">
              <CustomCheckbox
                name="is_active"
                checked={formik.values.is_active}
                onChange={(e) =>
                  formik.setFieldValue("is_active", e.target.checked)
                }
                label="Activo"
                className={checkboxClassname}
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {formik.isSubmitting ? (
                <>
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Guardando...
                </>
              ) : isEdit ? (
                "Actualizar"
              ) : (
                "Crear"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
