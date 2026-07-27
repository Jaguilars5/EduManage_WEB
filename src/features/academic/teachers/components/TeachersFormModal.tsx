import { useFormik } from "formik";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { useCityOptions } from "@features/students/student/hooks/useCityOptions";
import { useDocumentTypeOptions } from "@features/students/student/hooks/useDocumentTypeOptions";
import { useParishOptions } from "@features/students/student/hooks/useParishOptions";
import { CustomInput, CustomSelect } from "@shared/components/Form";

import { teacherCreateSchema, teacherEditSchema } from "../teachers.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  TeacherCreateFormValues,
  TeacherEditFormValues,
  TeacherT,
} from "../teachers.types";

const getFieldLabel = (f: string): string =>
  ({
    document_number: "Numero de documento",
    names: "Nombres",
    last_names: "Apellidos",
    email: "Correo electronico",
    birth_date: "Fecha de nacimiento",
    phone: "Telefono",
    document_type: "Tipo de documento",
    parish: "Parroquia",
    non_field_errors: "Error general",
  })[f] || f;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingItem: TeacherT | null;
  submitErrors: SubmitErrorState;
  onCreate: (values: TeacherCreateFormValues) => Promise<void>;
  onUpdate: (values: TeacherEditFormValues) => Promise<void>;
}

const emptyValues: TeacherCreateFormValues = {
  document_number: "",
  names: "",
  last_names: "",
  email: "",
  birth_date: "",
  phone: "",
  document_type: null,
  parish: null,
};

const buildEditValues = (teacher: TeacherT | null): TeacherEditFormValues => ({
  document_number: teacher?.dni ?? "",
  names: teacher?.names ?? "",
  last_names: teacher?.last_names ?? "",
  email: teacher?.email ?? "",
  birth_date: teacher?.birth_date ?? "",
  phone: teacher?.phone ?? "",
  document_type: teacher?.document_type_id ?? null,
  parish: teacher?.parish_id ?? null,
});

export const TeachersFormModal = ({
  isOpen,
  onClose,
  isEdit,
  editingItem,
  submitErrors,
  onCreate,
  onUpdate,
}: Props) => {
  const [selectedCity, setSelectedCity] = useState("");
  const { cityOptions } = useCityOptions();
  const { documentTypeOptions } = useDocumentTypeOptions();
  const { parishOptions } = useParishOptions(selectedCity);

  useEffect(() => {
    setSelectedCity(editingItem?.city_id ? String(editingItem.city_id) : "");
  }, [editingItem?.city_id, isOpen]);

  const createFormik = useFormik<TeacherCreateFormValues>({
    initialValues: emptyValues,
    validationSchema: teacherCreateSchema,
    onSubmit: async (values) => {
      await onCreate(values);
    },
    enableReinitialize: true,
  });

  const editFormik = useFormik<TeacherEditFormValues>({
    initialValues: buildEditValues(editingItem),
    validationSchema: teacherEditSchema,
    onSubmit: async (values) => {
      await onUpdate(values);
    },
    enableReinitialize: true,
  });

  const formik = isEdit ? editFormik : createFormik;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg animate-slide-up overflow-y-auto rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {isEdit ? "Editar" : "Nuevo"} Docente
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              {isEdit
                ? "Actualice los datos del docente"
                : "Complete los datos del nuevo docente"}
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

        {(submitErrors.general.length > 0 ||
          Object.keys(submitErrors.validation).length > 0) && (
          <div className="mx-5 mt-3 rounded-lg border border-danger/30 bg-danger-bg p-4 shadow-sm">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 size-5 shrink-0 text-danger">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <div className="flex-1">
                <p className="mb-2 text-sm font-semibold text-danger">
                  Error al guardar
                </p>
                {submitErrors.general.length > 0 && (
                  <ul>
                    {submitErrors.general.map((error, index) => (
                      <li key={index} className="text-sm text-danger">
                        - {error}
                      </li>
                    ))}
                  </ul>
                )}
                {Object.keys(submitErrors.validation).length > 0 && (
                  <ul>
                    {Object.entries(submitErrors.validation).map(
                      ([field, message]) => (
                        <li key={field} className="text-sm text-danger">
                          <span className="font-semibold">
                            {getFieldLabel(field)}:
                          </span>{" "}
                          {message}
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Numero de documento"
              name="document_number"
              value={formik.values.document_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              type="text"
              error={
                formik.touched.document_number
                  ? formik.errors.document_number
                  : undefined
              }
              className={inputClassname}
            />
            <CustomSelect
              label="Tipo de documento"
              name="document_type"
              placeholder="Seleccionar"
              value={
                formik.values.document_type != null
                  ? String(formik.values.document_type)
                  : ""
              }
              options={documentTypeOptions}
              onChange={(option) =>
                formik.setFieldValue(
                  "document_type",
                  option.value ? Number(option.value) : null,
                )
              }
              className={selectClassname}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Nombres"
              name="names"
              value={formik.values.names}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              type="text"
              error={formik.touched.names ? formik.errors.names : undefined}
              className={inputClassname}
            />
            <CustomInput
              label="Apellidos"
              name="last_names"
              value={formik.values.last_names}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              type="text"
              error={
                formik.touched.last_names ? formik.errors.last_names : undefined
              }
              className={inputClassname}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Fecha de nacimiento"
              name="birth_date"
              value={formik.values.birth_date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              type="date"
              error={
                formik.touched.birth_date ? formik.errors.birth_date : undefined
              }
              className={inputClassname}
            />
            <CustomInput
              label="Telefono"
              name="phone"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              type="text"
              error={formik.touched.phone ? formik.errors.phone : undefined}
              className={inputClassname}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CustomSelect
              name="city"
              label="Ciudad"
              placeholder="Seleccionar ciudad"
              value={selectedCity}
              options={cityOptions}
              onChange={(option) => {
                setSelectedCity(option.value as string);
                formik.setFieldValue("parish", null);
              }}
              className={selectClassname}
            />
            <CustomSelect
              name="parish"
              label="Parroquia"
              placeholder="Seleccionar parroquia"
              value={
                formik.values.parish != null ? String(formik.values.parish) : ""
              }
              options={selectedCity ? parishOptions : []}
              onChange={(option) =>
                formik.setFieldValue(
                  "parish",
                  option.value ? Number(option.value) : null,
                )
              }
              className={selectClassname}
            />
          </div>

          <CustomInput
            label="Correo electronico"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            type="email"
            error={formik.touched.email ? formik.errors.email : undefined}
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
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:bg-primary-hover disabled:opacity-60"
            >
              {formik.isSubmitting
                ? "Guardando..."
                : isEdit
                  ? "Actualizar"
                  : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
