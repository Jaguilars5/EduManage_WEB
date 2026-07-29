import * as Yup from "yup";

export const representativeSchema = Yup.object({
  student: Yup.number().nullable().required("El estudiante es obligatorio"),
  kinship: Yup.string().required("El parentesco es obligatorio"),
  dni: Yup.string().required("El DNI es obligatorio"),
  names: Yup.string().required("Los nombres son obligatorios"),
  last_names: Yup.string().required("Los apellidos son obligatorios"),
  email: Yup.string().email("Email inválido"),
  phone: Yup.string(),
  address: Yup.string(),
  city: Yup.number().nullable(),
  parish: Yup.number().nullable(),
  document_type: Yup.number().nullable(),
  is_active: Yup.boolean(),
});
