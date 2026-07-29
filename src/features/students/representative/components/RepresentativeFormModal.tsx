import { useFormik } from "formik";
import { X } from "lucide-react";
import { useState } from "react";

import { checkboxClassname, inputClassname, selectClassname } from "@app/styles/styles";
import { useKinshipOptions } from "@features/students";
import { useCityOptions } from "@features/students/student/hooks/useCityOptions";
import { useDocumentTypeOptions } from "@features/students/student/hooks/useDocumentTypeOptions";
import { useParishOptions } from "@features/students/student/hooks/useParishOptions";
import { CustomCheckbox, CustomInput, CustomSelect } from "@shared/components/Form";
import { useStudentOptions } from "@shared/hooks/useStudentOptions";

import { representativeSchema } from "../representative.utils";

import type {
  RepresentativeFormValues,
  RepresentativeT,
} from "../representative.types";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

const getFieldLabel = (f: string): string =>
  ({
    student: "Estudiante",
    kinship: "Parentesco",
    dni: "DNI",
    names: "Nombres",
    last_names: "Apellidos",
    email: "Email",
    phone: "Teléfono",
    address: "Dirección",
    city: "Ciudad",
    parish: "Parroquia",
    document_type: "Tipo documento",
    non_field_errors: "Error general",
  })[f] || f;
interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingRepresentative: RepresentativeT | null;
  onSubmit: (values: RepresentativeFormValues) => Promise<void>;
  submitErrors: SubmitErrorState;
}
export const RepresentativeFormModal = ({
  isOpen,
  onClose,
  isEdit,
  editingRepresentative,
  onSubmit,
  submitErrors,
}: Props) => {
  const [selectedCity, setSelectedCity] = useState<string>("");
  const { studentOptions } = useStudentOptions();
  const { kinshipOptions } = useKinshipOptions();
  const { cityOptions } = useCityOptions();
  const { parishOptions } = useParishOptions(selectedCity);
  const { documentTypeOptions } = useDocumentTypeOptions();

  const getIV = (): RepresentativeFormValues => {
    if (editingRepresentative)
      return {
        student: null,
        kinship: "",
        dni: editingRepresentative.dni,
        names: editingRepresentative.names,
        last_names: editingRepresentative.last_names,
        email: editingRepresentative.email,
        phone: editingRepresentative.phone,
        address: editingRepresentative.address,
        city: editingRepresentative.city,
        parish: null,
        document_type: null,
        is_active: editingRepresentative.is_active,
      };
    return {
      student: null,
      kinship: "",
      dni: "",
      names: "",
      last_names: "",
      email: "",
      phone: "",
      address: "",
      city: null,
      parish: null,
      document_type: null,
      is_active: true,
    };
  };
  const formik = useFormik<RepresentativeFormValues>({
    initialValues: getIV(),
    validationSchema: representativeSchema,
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
              {isEdit ? "Editar" : "Nuevo"} Representante
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Configure los datos del representante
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
                    {submitErrors.general.map((e, i) => (
                      <li key={i} className="text-sm text-danger">
                        • {e}
                      </li>
                    ))}
                  </ul>
                )}
                {Object.keys(submitErrors.validation).length > 0 && (
                  <ul>
                    {Object.entries(submitErrors.validation).map(([f, m]) => (
                      <li key={f} className="text-sm text-danger">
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
          {!isEdit && (
            <>
              <CustomSelect
                label="Estudiante *"
                name="student"
                placeholder="Seleccionar estudiante..."
                value={formik.values.student != null ? String(formik.values.student) : ""}
                onChange={(o) =>
                  formik.setFieldValue("student", o.value ? Number(o.value) : null)
                }
                error={formik.touched.student ? formik.errors.student : undefined}
                options={studentOptions}
                className={selectClassname}
              />
              <CustomSelect
                label="Parentesco *"
                name="kinship"
                placeholder="Seleccionar parentesco..."
                value={formik.values.kinship}
                onChange={(o) =>
                  formik.setFieldValue("kinship", String(o.value))
                }
                error={formik.touched.kinship ? formik.errors.kinship : undefined}
                options={kinshipOptions}
                className={selectClassname}
              />
            </>
          )}
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="DNI"
              name="dni"
              value={formik.values.dni}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="text"
              error={formik.touched.dni ? formik.errors.dni : undefined}
              className={inputClassname}
            />
            <CustomSelect
              label="Tipo Documento"
              name="document_type"
              placeholder="Seleccionar"
              value={formik.values.document_type != null ? String(formik.values.document_type) : ""}
              onChange={(o) =>
                formik.setFieldValue("document_type", o.value ? Number(o.value) : null)
              }
              error={formik.touched.document_type ? formik.errors.document_type : undefined}
              options={documentTypeOptions}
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
                formik.touched.last_names ? formik.errors.last_names : undefined
              }
              className={inputClassname}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CustomInput
              label="Email"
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
              label="Ciudad"
              name="city"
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
              label="Parroquia"
              name="parish"
              placeholder="Seleccionar parroquia"
              value={formik.values.parish != null ? String(formik.values.parish) : ""}
              options={selectedCity ? parishOptions : []}
              onChange={(o) =>
                formik.setFieldValue("parish", o.value ? Number(o.value) : null)
              }
              className={selectClassname}
            />
          </div>
          <CustomInput
            label="Dirección"
            name="address"
            value={formik.values.address}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="text"
            error={formik.touched.address ? formik.errors.address : undefined}
            className={inputClassname}
          />
          {isEdit && (
            <CustomCheckbox
              name="is_active"
              checked={formik.values.is_active}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              label="Activo"
              className={checkboxClassname}
            />
          )}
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
              {formik.isSubmitting ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
