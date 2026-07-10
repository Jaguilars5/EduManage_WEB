import * as Yup from "yup";

export const markAttendedSchema = Yup.object({
  response_actions: Yup.string()
    .max(500, "Las acciones no deben exceder 500 caracteres")
    .required("Las acciones de respuesta son obligatorias"),
});
