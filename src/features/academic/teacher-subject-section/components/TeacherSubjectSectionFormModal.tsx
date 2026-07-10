import { useFormik } from "formik";
import { X } from "lucide-react";

import { checkboxClassname, selectClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomCheckbox, CustomSelect } from "@shared/components/Form";

import { teacherSubjectSectionSchema } from "../teacher-subject-section.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

import type {
  TeacherSubjectSectionFormValues,
  TeacherSubjectSectionT,
} from "../teacher-subject-section.types";

const getFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    user: "Docente",
    subject_offering: "Oferta de materia",
    non_field_errors: "Error general",
  };
  return labels[field] || field;
};

interface TeacherSubjectSectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingTeacherSubjectSection: TeacherSubjectSectionT | null;
  userOptions: { label: string; value: string }[];
  subjectOfferingOptions: { label: string; value: string }[];
  onSubmit: (values: TeacherSubjectSectionFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}

export const TeacherSubjectSectionFormModal: React.FC<
  TeacherSubjectSectionFormModalProps
> = ({
  isOpen,
  onClose,
  isEdit,
  editingTeacherSubjectSection,
  userOptions,
  subjectOfferingOptions,
  onSubmit,
  submitErrors,
}) => {
  const getInitialValues = (): TeacherSubjectSectionFormValues => {
    if (editingTeacherSubjectSection) {
      return {
        user: editingTeacherSubjectSection.user,
        subject_offering: editingTeacherSubjectSection.subject_offering,
        is_active: editingTeacherSubjectSection.is_active,
      };
    }
    return {
      user: 0,
      subject_offering: 0,
      is_active: true,
    };
  };

  const formik = useFormik<TeacherSubjectSectionFormValues>({
    initialValues: getInitialValues(),
    validationSchema: teacherSubjectSectionSchema,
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
              {isEdit ? "Editar Asignacion" : "Nueva Asignacion"}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Asigne un docente a una oferta de materia
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text"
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
          <CustomSelect
            label="Docente"
            name="user"
            value={String(formik.values.user)}
            onChange={(option) =>
              formik.setFieldValue("user", Number(option.value))
            }
            error={formik.touched.user ? formik.errors.user : undefined}
            options={userOptions}
            className={selectClassname}
          />

          <CustomSelect
            label="Oferta de Materia"
            name="subject_offering"
            value={String(formik.values.subject_offering)}
            onChange={(option) =>
              formik.setFieldValue("subject_offering", Number(option.value))
            }
            error={
              formik.touched.subject_offering
                ? formik.errors.subject_offering
                : undefined
            }
            options={subjectOfferingOptions}
            className={selectClassname}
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
