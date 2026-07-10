import { useFormik } from "formik";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { CustomInput, CustomSelect } from "@shared/components/Form";
import { apiClient } from "@shared/services/api.client";

import { teacherCreateSchema, teacherEditSchema } from "../teachers.utils";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  TeacherCreateFormValues,
  TeacherEditFormValues,
  TeacherT,
} from "../teachers.types";

const getFieldLabel = (f: string): string =>
  ({
    document_number: "N° Documento",
    names: "Nombres",
    last_names: "Apellidos",
    email: "Correo Electrónico",
    password: "Contraseña",
    role_id: "Rol",
    birth_date: "Fecha de Nacimiento",
    phone: "Teléfono",
    document_type: "Tipo de Documento",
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

export const TeachersFormModal = ({
  isOpen,
  onClose,
  isEdit,
  editingItem,
  submitErrors,
  onCreate,
  onUpdate,
}: Props) => {
  const [roleOptions, setRoleOptions] = useState<SelectOptionT[]>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<
    SelectOptionT[]
  >([]);

  useEffect(() => {
    apiClient
      .get("/api/iam/roles/?page_size=100")
      .then(({ data }) => {
        const results = data.data?.results ?? data.data ?? [];
        setRoleOptions(
          results.map((r: { id: number; name: string }) => ({
            label: r.name,
            value: String(r.id),
          })),
        );
      })
      .catch(() => setRoleOptions([]));

    apiClient
      .get("/api/people/document-types/?page_size=100")
      .then(({ data }) => {
        const results = data.data?.results ?? data.data ?? [];
        setDocumentTypeOptions(
          results.map((d: { id: number; name: string }) => ({
            label: d.name,
            value: String(d.id),
          })),
        );
      })
      .catch(() => setDocumentTypeOptions([]));
  }, []);

  const createFormik = useFormik<TeacherCreateFormValues>({
    initialValues: {
      document_number: "",
      names: "",
      last_names: "",
      email: "",
      password: "",
      role_id: 0,
      birth_date: "",
      phone: "",
      document_type: null,
      parish: null,
    },
    validationSchema: teacherCreateSchema,
    onSubmit: async (values) => {
      await onCreate(values);
    },
    enableReinitialize: true,
  });

  const editFormik = useFormik<TeacherEditFormValues>({
    initialValues: {
      email: editingItem?.email ?? "",
      role_id: editingItem?.role_id ?? 0,
    },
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
              <div className="grid grid-cols-2 gap-4">
                <CustomInput
                  label="N° Documento"
                  name="document_number"
                  value={
                    (formik.values as TeacherCreateFormValues).document_number
                  }
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  type="text"
                  error={
                    (formik.touched as unknown as TeacherCreateFormValues)
                      .document_number
                      ? (formik.errors as unknown as TeacherCreateFormValues)
                          .document_number
                      : undefined
                  }
                  className={inputClassname}
                />
                <CustomSelect
                  label="Tipo de Documento"
                  name="document_type"
                  placeholder="Seleccionar"
                  value={
                    (formik.values as TeacherCreateFormValues).document_type !=
                    null
                      ? String(
                          (formik.values as TeacherCreateFormValues)
                            .document_type,
                        )
                      : ""
                  }
                  options={documentTypeOptions}
                  onChange={(o) =>
                    formik.setFieldValue(
                      "document_type",
                      o.value ? Number(o.value) : null,
                    )
                  }
                  className={selectClassname}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <CustomInput
                  label="Nombres"
                  name="names"
                  value={(formik.values as TeacherCreateFormValues).names}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  type="text"
                  error={
                    (formik.touched as unknown as TeacherCreateFormValues).names
                      ? (formik.errors as unknown as TeacherCreateFormValues)
                          .names
                      : undefined
                  }
                  className={inputClassname}
                />
                <CustomInput
                  label="Apellidos"
                  name="last_names"
                  value={(formik.values as TeacherCreateFormValues).last_names}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  type="text"
                  error={
                    (formik.touched as unknown as TeacherCreateFormValues)
                      .last_names
                      ? (formik.errors as unknown as TeacherCreateFormValues)
                          .last_names
                      : undefined
                  }
                  className={inputClassname}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <CustomInput
                  label="Fecha de Nacimiento"
                  name="birth_date"
                  value={(formik.values as TeacherCreateFormValues).birth_date}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  type="date"
                  className={inputClassname}
                />
                <CustomInput
                  label="Teléfono"
                  name="phone"
                  value={(formik.values as TeacherCreateFormValues).phone}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  type="text"
                  className={inputClassname}
                />
              </div>
              <CustomInput
                label="Contraseña"
                name="password"
                value={(formik.values as TeacherCreateFormValues).password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                type="password"
                error={
                  (formik.touched as unknown as TeacherCreateFormValues)
                    .password
                    ? (formik.errors as unknown as TeacherCreateFormValues)
                        .password
                    : undefined
                }
                className={inputClassname}
              />
            </>
          )}
          <CustomInput
            label="Correo Electrónico"
            name="email"
            value={formik.values.email ?? ""}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            type="email"
            error={formik.touched.email ? formik.errors.email : undefined}
            className={inputClassname}
          />
          <CustomSelect
            name="role_id"
            label="Rol"
            placeholder="Seleccionar rol"
            value={formik.values.role_id ? String(formik.values.role_id) : ""}
            options={roleOptions}
            onChange={(o) =>
              formik.setFieldValue("role_id", o.value ? Number(o.value) : 0)
            }
            className={selectClassname}
            error={formik.touched.role_id ? formik.errors.role_id : undefined}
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
