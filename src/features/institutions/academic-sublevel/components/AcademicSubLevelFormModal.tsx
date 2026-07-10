import { useFormik } from "formik";
import { X } from "lucide-react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomInput, CustomSelect } from "@shared/components/Form";

import { academicSubLevelSchema } from "../academic-sublevel.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  AcademicSubLevelFormValues,
  AcademicSubLevelT,
} from "../academic-sublevel.types";
const getFieldLabel = (f: string): string =>
  ({
    code: "Codigo",
    name: "Nombre",
    description: "Descripcion",
    academic_level: "Nivel",
    non_field_errors: "Error general",
  })[f] || f;

interface AcademicSubLevelFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingAcademicSubLevel: AcademicSubLevelT | null;
  onSubmit: (values: AcademicSubLevelFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
  academicLevelOptions: { label: string; value: string }[];
}

export const AcademicSubLevelFormModal: React.FC<
  AcademicSubLevelFormModalProps
> = ({
  isOpen,
  onClose,
  isEdit,
  editingAcademicSubLevel,
  onSubmit,
  submitErrors,
  academicLevelOptions,
}) => {
  const getInitialValues = (): AcademicSubLevelFormValues => {
    if (editingAcademicSubLevel)
      return {
        code: editingAcademicSubLevel.code,
        name: editingAcademicSubLevel.name,
        description: editingAcademicSubLevel.description,
        academic_level: editingAcademicSubLevel.academic_level,
      };
    return {
      code: "",
      name: "",
      description: "",
      academic_level: 0,
    };
  };

  const formik = useFormik<AcademicSubLevelFormValues>({
    initialValues: getInitialValues(),
    validationSchema: academicSubLevelSchema,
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
              {isEdit ? "Editar" : "Nuevo"} Subnivel
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Configure el subnivel academico
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted transition-colors"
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
            placeholder="Ej: BASICA-MEDIA"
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
            placeholder="Ej: Bi¡sica Media"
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
          <CustomSelect
            label="Nivel Academico"
            name="academic_level"
            value={String(formik.values.academic_level)}
            onChange={(o) =>
              formik.setFieldValue("academic_level", Number(o.value))
            }
            options={academicLevelOptions}
            className={selectClassname}
            error={
              formik.touched.academic_level
                ? formik.errors.academic_level
                : undefined
            }
          />
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:bg-primary-hover disabled:opacity-60 transition-colors"
            >
              {formik.isSubmitting ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
