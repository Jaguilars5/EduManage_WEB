import { useFormik } from "formik";
import { X } from "lucide-react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomInput, CustomSelect } from "@shared/components/Form";

import { studentNoteSchema } from "../student-notes.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  StudentNoteFormValues,
  StudentNoteT,
} from "../student-notes.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingItem: StudentNoteT | null;
  onSubmit: (values: StudentNoteFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
  enrollmentOptions: { label: string; value: string }[];
  evaluativeActivityOptions: { label: string; value: string }[];
  gradeTypeOptions: { label: string; value: string }[];
  qualitativeScaleOptions: { label: string; value: string }[];
}

const getFieldLabel = (field: string): string =>
  ({
    enrollment: "Matricula",
    evaluative_activity: "Actividad",
    grading_mode: "Tipo",
    numeric_score: "Puntaje",
    qualitative_scale: "Escala",
    teacher_observation: "Observacion",
    non_field_errors: "Error general",
  })[field] || field;

const getInitialValues = (
  editing?: StudentNoteT | null,
): StudentNoteFormValues => {
  if (editing)
    return {
      enrollment: editing.enrollment ?? "",
      evaluative_activity: editing.evaluative_activity ?? "",
      grading_mode: editing.grading_mode,
      numeric_score: editing.numeric_score ?? null,
      qualitative_scale: editing.qualitative_scale ?? "",
      teacher_observation: editing.teacher_observation ?? "",
    };
  return {
    enrollment: "",
    evaluative_activity: "",
    grading_mode: "",
    numeric_score: null,
    qualitative_scale: "",
    teacher_observation: "",
  };
};

export const StudentNotesFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  isEdit,
  editingItem,
  onSubmit,
  submitErrors,
  enrollmentOptions,
  evaluativeActivityOptions,
  gradeTypeOptions,
  qualitativeScaleOptions,
}) => {
  const formik = useFormik<StudentNoteFormValues>({
    initialValues: getInitialValues(editingItem),
    validationSchema: studentNoteSchema,
    onSubmit,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {isEdit ? "Editar" : "Nueva"} Nota
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              {isEdit
                ? "Modifique los datos de la nota"
                : "Registre una nueva nota academica"}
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
          {isEdit && editingItem && (
            <div className="rounded-lg bg-surface-secondary p-3 text-sm text-text-secondary">
              <p>
                <strong>Matricula:</strong> {editingItem.enrollment_name}
              </p>
              <p>
                <strong>Actividad:</strong>{" "}
                {editingItem.evaluative_activity_title}
              </p>
            </div>
          )}

          {!isEdit && (
            <>
              <CustomSelect
                label="Matricula"
                name="enrollment"
                options={enrollmentOptions}
                value={formik.values.enrollment}
                onChange={(option) =>
                  formik.setFieldValue("enrollment", option.value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.enrollment
                    ? formik.errors.enrollment
                    : undefined
                }
                className={selectClassname}
                placeholder="Seleccione"
              />
              <CustomSelect
                label="Actividad"
                name="evaluative_activity"
                options={evaluativeActivityOptions}
                value={formik.values.evaluative_activity}
                onChange={(option) =>
                  formik.setFieldValue("evaluative_activity", option.value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.evaluative_activity
                    ? formik.errors.evaluative_activity
                    : undefined
                }
                className={selectClassname}
                placeholder="Seleccione"
              />
            </>
          )}

          <CustomSelect
            label="Tipo"
            name="grading_mode"
            options={gradeTypeOptions}
            value={formik.values.grading_mode}
            onChange={(option) =>
              formik.setFieldValue("grading_mode", option.value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.grading_mode
                ? formik.errors.grading_mode
                : undefined
            }
            className={selectClassname}
            placeholder="Seleccione"
          />

          <CustomInput
            label="Puntaje (0-10)"
            name="numeric_score"
            value={formik.values.numeric_score ?? ""}
            onBlur={formik.handleBlur}
            onChange={(e) =>
              formik.setFieldValue(
                "numeric_score",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
            type="number"
            min={0}
            max={10}
            error={
              formik.touched.numeric_score
                ? formik.errors.numeric_score
                : undefined
            }
            className={inputClassname}
          />

          <CustomSelect
            label="Escala Cualitativa"
            name="qualitative_scale"
            options={qualitativeScaleOptions}
            value={formik.values.qualitative_scale}
            onChange={(option) =>
              formik.setFieldValue("qualitative_scale", option.value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.qualitative_scale
                ? formik.errors.qualitative_scale
                : undefined
            }
            className={selectClassname}
            placeholder="Seleccione"
          />

          <CustomInput
            label="Observacion"
            name="teacher_observation"
            value={formik.values.teacher_observation}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={
              formik.touched.teacher_observation
                ? formik.errors.teacher_observation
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
