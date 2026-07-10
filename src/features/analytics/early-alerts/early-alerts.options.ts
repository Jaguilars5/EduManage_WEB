import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";

export const attendedOptions: SelectOptionT[] = [
  { label: "Todos", value: "" },
  { label: "Pendiente", value: "false" },
  { label: "Atendida", value: "true" },
];

export const urgencyOptions: SelectOptionT[] = [
  { label: "Todos", value: "" },
  { label: "Baja", value: "low" },
  { label: "Media", value: "medium" },
  { label: "Alta", value: "high" },
  { label: "Crítica", value: "critical" },
];

export const alertTypeOptions: SelectOptionT[] = [
  { label: "Todos", value: "" },
  { label: "Baja Asistencia", value: "low_attendance" },
  { label: "Calificaciones Bajas", value: "failing_grades" },
  { label: "Problemas de Conducta", value: "behavioral" },
  { label: "Riesgo de Deserción", value: "dropout_risk" },
  { label: "Problemas Socioemocionales", value: "socioemotional" },
];

export const alertTypeLabels: Record<string, string> = {
  low_attendance: "Baja Asistencia",
  failing_grades: "Calificaciones Bajas",
  behavioral: "Problemas de Conducta",
  dropout_risk: "Riesgo de Deserción",
  socioemotional: "Problemas Socioemocionales",
};

export const urgencyLabels: Record<string, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica",
};

export const orderingOptions: SelectOptionT[] = [
  { label: "Todos", value: "" },
  { label: "Detectado (reciente)", value: "-detected_at" },
  { label: "Detectado (antiguo)", value: "detected_at" },
  { label: "Urgencia (asc)", value: "urgency_level" },
  { label: "Urgencia (desc)", value: "-urgency_level" },
];

export const useEarlyAlertFilterCatalogs = () => {
  const { academicPeriodOptions } = useAcademicPeriodOptions();
  const periodOptions: SelectOptionT[] = [
    { label: "Todos", value: "" },
    ...academicPeriodOptions,
  ];
  return { academicPeriodOptions: periodOptions };
};
