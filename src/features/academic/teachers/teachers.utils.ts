import * as Yup from "yup";

const teacherPersonSchema = {
  document_number: Yup.string()
    .required("El numero de documento es obligatorio")
    .max(20, "No debe exceder 20 caracteres"),
  names: Yup.string()
    .required("Los nombres son obligatorios")
    .max(100, "No debe exceder 100 caracteres"),
  last_names: Yup.string()
    .required("Los apellidos son obligatorios")
    .max(100, "No debe exceder 100 caracteres"),
  email: Yup.string()
    .email("Debe ser un email valido")
    .required("El email es obligatorio")
    .max(254, "No debe exceder 254 caracteres"),
  birth_date: Yup.string(),
  phone: Yup.string().max(15, "No debe exceder 15 caracteres"),
  document_type: Yup.number().nullable(),
  parish: Yup.number().nullable(),
};

export const teacherCreateSchema = Yup.object({
  ...teacherPersonSchema,
});

export const teacherEditSchema = Yup.object(teacherPersonSchema);
