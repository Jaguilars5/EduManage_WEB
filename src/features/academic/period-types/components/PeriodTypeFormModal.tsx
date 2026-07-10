import { useFormik } from "formik";
import { X } from "lucide-react";

import { checkboxClassname, inputClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomCheckbox, CustomInput } from "@shared/components/Form";

import { periodTypeSchema } from "../period-types.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

import type { PeriodTypeFormValues, PeriodTypeT } from "../period-types.types";

const getFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    code: "Codigo",
    name: "Nombre",
    description: "Descripcion",
    divisions_per_year: "Divisiones por año",
    non_field_errors: "Error general",
  };
  return labels[field] || field;
};

interface PeriodTypeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingPeriodType: PeriodTypeT | null;
  onSubmit: (values: PeriodTypeFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}

export const PeriodTypeFormModal: React.FC<PeriodTypeFormModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  editingPeriodType,
  onSubmit,
  submitErrors,
}) => {
  const getInitialValues = (): PeriodTypeFormValues => {
    if (editingPeriodType) {
      return {
        code: editingPeriodType.code,
        name: editingPeriodType.name,
        description: editingPeriodType.description,
        divisions_per_year: editingPeriodType.divisions_per_year,
        is_active: editingPeriodType.is_active,
      };
    }
    return {
      code: "",
      name: "",
      description: "",
      divisions_per_year: 1,
      is_active: true,
    };
  };

  const formik = useFormik<PeriodTypeFormValues>({
    initialValues: getInitialValues(),
    validationSchema: periodTypeSchema,
    onSubmit,
  });

  if (!isOpen) return null;

  const hasSubmitErrors =
    submitErrors.general.length > 0 ||
    Object.keys(submitErrors.validation).length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {isEdit ? "Editar Tipo de Periodo" : "Nuevo Tipo de Periodo"}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Configure el tipo de periodo academico
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-muted hover:text-text"
          >
            <X className="size-5" />
          </button>
        </div>

        {hasSubmitErrors && (
          <ErrorsInForm
            submitErrors={submitErrors}
            getFieldLabel={getFieldLabel}
          />
        )}

        <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Codigo"
              name="code"
              placeholder="Ej: QUIMESTRE_1"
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
              placeholder="Ej: Quimestre 1"
              value={formik.values.name}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={formik.touched.name ? formik.errors.name : undefined}
              className={inputClassname}
            />
          </div>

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

          <CustomInput
            label="Divisiones por año"
            name="divisions_per_year"
            placeholder="Ej: 3"
            value={formik.values.divisions_per_year}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="number"
            min={1}
            max={12}
            error={
              formik.touched.divisions_per_year
                ? formik.errors.divisions_per_year
                : undefined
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
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {formik.isSubmitting ? (
                <>
                  <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-primary-fg/30 border-t-primary-fg" />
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
