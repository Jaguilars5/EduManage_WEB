import * as Yup from "yup";

export const periodGradeSummarySchema = Yup.object({
  formative_avg: Yup.number().min(0).max(10).required(),
  summative_avg: Yup.number().min(0).max(10).required(),
  final_avg_truncated: Yup.number().min(0).max(10).required(),
  is_failing: Yup.boolean(),
  enrollment: Yup.number().required("La matrícula es obligatoria"),
  subject_offering: Yup.number().required(
    "La oferta de materia es obligatoria",
  ),
  academic_period: Yup.number().required("El período académico es obligatorio"),
  qualitative_scale: Yup.number().nullable(),
  promotion_status: Yup.string().nullable(),
});
