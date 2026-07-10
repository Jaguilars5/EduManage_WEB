export const ENROLLMENT_STATUS_OPTIONS = [
  {
    label: "Activo",
    value: "ACT",
    badge: "default" as const,
    dot: "bg-emerald-500",
  },
  {
    label: "Retirado",
    value: "WITHDRAWN",
    badge: "outline" as const,
    dot: "bg-slate-400",
  },
  {
    label: "Egresado",
    value: "GRADUATED",
    badge: "secondary" as const,
    dot: "bg-blue-500",
  },
];
export const getStatusConfig = (status: string) =>
  ENROLLMENT_STATUS_OPTIONS.find((o) => o.value === status) ?? {
    label: status,
    value: status,
    badge: "outline" as const,
    dot: "bg-slate-400",
  };
export const formatDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("es-EC") : "—";
