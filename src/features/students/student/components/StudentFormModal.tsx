import { useFormik } from "formik";
import { useEffect, useState } from "react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { CustomInput } from "@shared/components/Form";
import { CustomSelect } from "@shared/components/Form/CustomSelect/CustomSelect";

import { useCityOptions } from "../hooks/useCityOptions";
import { useDocumentTypeOptions } from "../hooks/useDocumentTypeOptions";
import { useParishOptions } from "../hooks/useParishOptions";
import { useSpecialNeedsTypeOptions } from "@features/students/special-needs-type/hooks/useSpecialNeedsTypeOptions";

import type { StudentFormValues, StudentT } from "../student.types";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

const getFieldLabel = (f: string): string =>
  ({
    student_code: "Código",
    special_needs_type: "Tipo necesidad",
    has_special_needs: "Necesidades especiales",
    document_number: "N° Documento",
    names: "Nombres",
    last_names: "Apellidos",
    birth_date: "Fecha de Nacimiento",
    email: "Correo Electrónico",
    phone: "Teléfono",
    parish: "Parroquia",
    document_type: "Tipo de Documento",
    is_active: "Estado",
    non_field_errors: "Error general",
  })[f] || f;
interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingStudent: StudentT | null;
  onSubmit: (values: StudentFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}
const HAS_SPECIAL_NEEDS_OPTIONS = [
  { label: "No", value: "false" },
  { label: "Sí", value: "true" },
];
const IS_ACTIVE_OPTIONS = [
  { label: "Activo", value: "true" },
  { label: "Inactivo", value: "false" },
];
export const StudentFormModal = ({
  isOpen,
  onClose,
  isEdit,
  editingStudent,
  onSubmit,
  submitErrors,
}: Props) => {
  const [selectedCity, setSelectedCity] = useState<string>("");
  const { cityOptions } = useCityOptions();
  const { parishOptions } = useParishOptions(selectedCity);
  const { documentTypeOptions } = useDocumentTypeOptions();
  const { specialNeedsTypeOptions } = useSpecialNeedsTypeOptions();
  useEffect(() => {
    if (editingStudent?.city_id) {
      setSelectedCity(String(editingStudent.city_id));
    } else {
      setSelectedCity("");
    }
  }, [editingStudent?.id]);
  const getIV = (): StudentFormValues => {
    if (editingStudent)
      return {
        document_number: editingStudent.document_number ?? "",
        names: editingStudent.names ?? "",
        last_names: editingStudent.last_names ?? "",
        birth_date: editingStudent.birth_date ?? "",
        email: editingStudent.email ?? "",
        phone: editingStudent.phone ?? "",
        parish: editingStudent.parish_id ?? null,
        document_type: editingStudent.document_type_id ?? null,
        student_code: editingStudent.student_code,
        is_active: editingStudent.is_active,
        special_needs_type: editingStudent.special_needs_type,
        has_special_needs: editingStudent.has_special_needs,
      };
    return {
      document_number: "",
      names: "",
      last_names: "",
      birth_date: "",
      email: "",
      phone: "",
      parish: null,
      document_type: null,
      student_code: "",
      is_active: true,
      special_needs_type: null,
      has_special_needs: false,
    };
  };
  const formik = useFormik<StudentFormValues>({
    initialValues: getIV(),
    onSubmit,
    enableReinitialize: true,
  });
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg animate-slide-up overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {isEdit ? "Editar" : "Nuevo"} Estudiante
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {isEdit
                ? "Actualice los datos del estudiante"
                : "Complete los datos del nuevo estudiante"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        {(submitErrors.general.length > 0 ||
          Object.keys(submitErrors.validation).length > 0) && (
          <div className="mx-5 mt-3 rounded-lg border border-red-300 bg-red-50 p-4 shadow-sm">
            <div className="flex items-start gap-2">
              <svg
                className="mt-0.5 size-5 flex-shrink-0 text-red-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1">
                <p className="mb-2 text-sm font-semibold text-red-800">
                  Error al guardar
                </p>
                {submitErrors.general.length > 0 && (
                  <ul>
                    {submitErrors.general.map((e, i) => (
                      <li key={i} className="text-sm text-red-700">
                        • {e}
                      </li>
                    ))}
                  </ul>
                )}
                {Object.keys(submitErrors.validation).length > 0 && (
                  <ul>
                    {Object.entries(submitErrors.validation).map(([f, m]) => (
                      <li key={f} className="text-sm text-red-700">
                        <span className="font-semibold">
                          {getFieldLabel(f)}:
                        </span>{" "}
                        {m}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
        <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="N° Documento"
              name="document_number"
              value={formik.values.document_number}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={
                formik.touched.document_number
                  ? formik.errors.document_number
                  : undefined
              }
              className={inputClassname}
            />
            <CustomSelect
              name="document_type"
              label="Tipo de Documento"
              placeholder="Seleccionar"
              value={
                formik.values.document_type != null
                  ? String(formik.values.document_type)
                  : ""
              }
              options={documentTypeOptions}
              onChange={(o) => {
                formik.setFieldValue(
                  "document_type",
                  o.value ? Number(o.value) : null,
                );
              }}
              className={selectClassname}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Nombres"
              name="names"
              value={formik.values.names}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={formik.touched.names ? formik.errors.names : undefined}
              className={inputClassname}
            />
            <CustomInput
              label="Apellidos"
              name="last_names"
              value={formik.values.last_names}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={
                formik.touched.last_names
                  ? formik.errors.last_names
                  : undefined
              }
              className={inputClassname}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Fecha de Nacimiento"
              name="birth_date"
              value={formik.values.birth_date}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="date"
              error={
                formik.touched.birth_date
                  ? formik.errors.birth_date
                  : undefined
              }
              className={inputClassname}
            />
            <CustomInput
              label="Código"
              name="student_code"
              value={formik.values.student_code ?? ""}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={
                formik.touched.student_code
                  ? formik.errors.student_code
                  : undefined
              }
              className={inputClassname}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Correo Electrónico"
              name="email"
              value={formik.values.email}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="email"
              error={formik.touched.email ? formik.errors.email : undefined}
              className={inputClassname}
            />
            <CustomInput
              label="Teléfono"
              name="phone"
              value={formik.values.phone}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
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
              onChange={(o) => {
                setSelectedCity(o.value as string);
                formik.setFieldValue("parish", null);
              }}
              className={selectClassname}
            />
            <CustomSelect
              name="parish"
              label="Parroquia"
              placeholder="Seleccionar parroquia"
              value={
                formik.values.parish != null
                  ? String(formik.values.parish)
                  : ""
              }
              options={selectedCity ? parishOptions : []}
              onChange={(o) => {
                formik.setFieldValue(
                  "parish",
                  o.value ? Number(o.value) : null,
                );
              }}
              className={selectClassname}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <CustomSelect
              name="has_special_needs"
              label="Nec. Especiales"
              placeholder=""
              value={String(formik.values.has_special_needs)}
              options={HAS_SPECIAL_NEEDS_OPTIONS}
              onChange={(o) => {
                formik.setFieldValue(
                  "has_special_needs",
                  o.value === "true",
                );
                if (o.value === "false") {
                  formik.setFieldValue("special_needs_type", null);
                }
              }}
              className={selectClassname}
            />
            <CustomSelect
              name="special_needs_type"
              label="Tipo"
              placeholder="Seleccionar"
              value={
                formik.values.has_special_needs && formik.values.special_needs_type != null
                  ? String(formik.values.special_needs_type)
                  : ""
              }
              options={
                formik.values.has_special_needs
                  ? specialNeedsTypeOptions
                  : []
              }
              onChange={(o) => {
                formik.setFieldValue(
                  "special_needs_type",
                  o.value ? Number(o.value) : null,
                );
              }}
              className={selectClassname}
            />
            <CustomSelect
              name="is_active"
              label="Estado"
              placeholder=""
              value={String(formik.values.is_active)}
              options={IS_ACTIVE_OPTIONS}
              onChange={(o) => {
                formik.setFieldValue("is_active", o.value === "true");
              }}
              className={selectClassname}
            />
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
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
