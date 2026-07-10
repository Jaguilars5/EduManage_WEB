import { useFormik } from "formik";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { inputClassname, selectClassname } from "@app/styles/styles";
import { roleService } from "@features/iam/roles/roles.service";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import { CustomInput, CustomSelect } from "@shared/components/Form";

import { userCreateSchema, userEditSchema } from "../users.utils";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  UserCreateFormValues,
  UserEditFormValues,
  UserT,
} from "../users.types";

interface Option {
  label: string;
  value: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  editingItem: UserT | null;
  submitErrors: SubmitErrorState;
  onCreate: (values: UserCreateFormValues) => Promise<void>;
  onUpdate: (values: UserEditFormValues) => Promise<void>;
}

const getFieldLabel = (field: string): string =>
  ({
    document_number: "Numero de documento",
    names: "Nombres",
    last_names: "Apellidos",
    email: "Email",
    password: "Contrasena",
    role_id: "Rol",
  })[field] || field;

const createInitialValues: UserCreateFormValues = {
  document_number: "",
  names: "",
  last_names: "",
  email: "",
  password: "",
  role_id: 0,
};

const buildEditInitialValues = (item: UserT | null): UserEditFormValues => {
  if (!item) return { email: "", role_id: 0 };
  return { email: item.email, role_id: item.role_id ?? 0 };
};

export const UsersFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  isEdit,
  editingItem,
  submitErrors,
  onCreate,
  onUpdate,
}) => {
  const [roleOptions, setRoleOptions] = useState<Option[]>([]);

  useEffect(() => {
    if (isOpen) {
      roleService
        .list({ page: 1, pageSize: 100 })
        .then((roles) =>
          setRoleOptions(
            roles.map((r) => ({ label: r.name, value: String(r.id) })),
          ),
        )
        .catch(() => {});
    }
  }, [isOpen]);

  const formik = useFormik<UserCreateFormValues | UserEditFormValues>({
    initialValues: isEdit
      ? buildEditInitialValues(editingItem)
      : createInitialValues,
    validationSchema: isEdit ? userEditSchema : userCreateSchema,
    onSubmit: async (values) => {
      if (isEdit) {
        await onUpdate(values as UserEditFormValues);
      } else {
        await onCreate(values as UserCreateFormValues);
      }
    },
    enableReinitialize: isEdit,
  });

  const formValues = formik.values as UserCreateFormValues & UserEditFormValues;

  if (!isOpen) return null;

  const isSubmitting = formik.isSubmitting;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={isSubmitting ? undefined : onClose}
      />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              {isEdit ? "Editar Usuario" : "Nuevo Usuario"}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              {isEdit
                ? "Modifique los datos del usuario"
                : "Ingrese los datos del nuevo usuario"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-muted hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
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
          {!isEdit && (
            <>
              <CustomInput
                label="Numero de Documento"
                name="document_number"
                value={(formValues as UserCreateFormValues).document_number}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="text"
                error={
                  (formik.touched as Record<string, boolean>).document_number
                    ? (formik.errors as Record<string, string>).document_number
                    : undefined
                }
                className={inputClassname}
                disabled={isSubmitting}
              />
              <div className="grid grid-cols-2 gap-4">
                <CustomInput
                  label="Nombres"
                  name="names"
                  value={(formValues as UserCreateFormValues).names}
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  type="text"
                  error={
                    (formik.touched as Record<string, boolean>).names
                      ? (formik.errors as Record<string, string>).names
                      : undefined
                  }
                  className={inputClassname}
                  disabled={isSubmitting}
                />
                <CustomInput
                  label="Apellidos"
                  name="last_names"
                  value={(formValues as UserCreateFormValues).last_names}
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  type="text"
                  error={
                    (formik.touched as Record<string, boolean>).last_names
                      ? (formik.errors as Record<string, string>).last_names
                      : undefined
                  }
                  className={inputClassname}
                  disabled={isSubmitting}
                />
              </div>
              <CustomInput
                label="Contrasena"
                name="password"
                value={(formValues as UserCreateFormValues).password}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="password"
                error={
                  (formik.touched as Record<string, boolean>).password
                    ? (formik.errors as Record<string, string>).password
                    : undefined
                }
                className={inputClassname}
                disabled={isSubmitting}
              />
            </>
          )}
          <CustomInput
            label="Email"
            name="email"
            value={formValues.email}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="email"
            error={formik.touched.email ? formik.errors.email : undefined}
            className={inputClassname}
            disabled={isSubmitting}
          />
          <CustomSelect
            label="Rol"
            name="role_id"
            value={String(formValues.role_id)}
            onBlur={formik.handleBlur}
            onChange={(option) =>
              formik.setFieldValue("role_id", Number(option.value))
            }
            error={formik.touched.role_id ? formik.errors.role_id : undefined}
            options={roleOptions}
            className={selectClassname}
            disabled={isSubmitting}
          />
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-primary-fg/30 border-t-primary-fg" />
                  Guardando...
                </>
              ) : (
                "Guardar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
