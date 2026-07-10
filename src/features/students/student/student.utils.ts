import * as Yup from "yup";

export const getFullName = (s: { names: string; last_names: string }): string =>
  `${s.names} ${s.last_names}`.trim();
export const formatStudentStatus = (isActive: boolean): string =>
  isActive ? "Activo" : "Inactivo";

export const studentSchema = Yup.object({
  document_number: Yup.string().required("El N° Documento es obligatorio"),
  names: Yup.string().required("Los nombres son obligatorios"),
  last_names: Yup.string().required("Los apellidos son obligatorios"),
  birth_date: Yup.string(),
  email: Yup.string().email("Email inválido"),
  phone: Yup.string(),
  parish: Yup.number().nullable(),
  document_type: Yup.number().nullable(),
  student_code: Yup.string(),
  is_active: Yup.boolean(),
  special_needs_type: Yup.number().nullable(),
  has_special_needs: Yup.boolean(),
});
