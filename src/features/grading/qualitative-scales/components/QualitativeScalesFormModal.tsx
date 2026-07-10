import { useFormik } from "formik";
import { X } from "lucide-react";

import { inputClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomInput } from "@shared/components/Form";

import { qualitativeScaleSchema } from "../qualitative-scales.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  QualitativeScaleFormValues,
  QualitativeScaleT,
} from "../qualitative-scales.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingItem: QualitativeScaleT | null;
  onSubmit: (values: QualitativeScaleFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}

const getFieldLabel = (field: string): string =>
  ({
    code: "Codigo",
    name: "Nombre",
    description: "Descripcion",
    numeric_equivalence: "Equivalencia numerica",
    non_field_errors: "Error general",
  })[field] || field;

const getInitialValues = (
  editing?: QualitativeScaleT | null,
): QualitativeScaleFormValues => {
  if (editing)
    return {
      code: editing.code,
      name: editing.name,
      description: editing.description,
      numeric_equivalence: editing.numeric_equivalence,
    };
  return { code: "", name: "", description: "", numeric_equivalence: 0 };
};

export const QualitativeScalesFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  isEdit,
  editingItem,
  onSubmit,
  submitErrors,
}) => {
  const formik = useFormik<QualitativeScaleFormValues>({
    initialValues: getInitialValues(editingItem),
    validationSchema: qualitativeScaleSchema,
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
              {isEdit ? "Editar" : "Nueva"} Escala
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Configure la escala cualitativa
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>

        <ErrorsInForm
          submitErrors={submitErrors}
          getFieldLabel={getFieldLabel}
        />

        <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
          <CustomInput
            label="Codigo"
            name="code"
            placeholder="Ej: EXC, SAT..."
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
            placeholder="Ej: Excelente"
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
            placeholder="Ej: Desempeño excepcional..."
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
            label="Equivalencia Numerica (0-10)"
            name="numeric_equivalence"
            placeholder="Ej: 10.00"
            value={formik.values.numeric_equivalence}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="number"
            error={
              formik.touched.numeric_equivalence
                ? formik.errors.numeric_equivalence
                : undefined
            }
            className={inputClassname}
          />

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-fg hover:bg-primary-hover"
            >
              {formik.isSubmitting && (
                <span className="size-4 animate-spin rounded-full border-2 border-primary-fg border-t-transparent" />
              )}
              {isEdit ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
