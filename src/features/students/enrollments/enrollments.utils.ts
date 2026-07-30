export const ENROLLMENT_STATUS_OPTIONS = [
  {
    label: "Activa",
    value: "ACT",
    badge: "default" as const,
    dot: "bg-success",
  },
  {
    label: "Retirado",
    value: "RET",
    badge: "outline" as const,
    dot: "bg-text-muted",
  },
  {
    label: "Transferido",
    value: "TRS",
    badge: "outline" as const,
    dot: "bg-info",
  },
  {
    label: "Suspendido",
    value: "SUS",
    badge: "outline" as const,
    dot: "bg-warning",
  },
  {
    label: "Graduado",
    value: "GRA",
    badge: "secondary" as const,
    dot: "bg-primary",
  },
  {
    label: "Inactivo",
    value: "INA",
    badge: "outline" as const,
    dot: "bg-danger",
  },
];

export const ENROLLMENT_STATUS_SELECT_OPTIONS = ENROLLMENT_STATUS_OPTIONS.map(
  ({ label, value }) => ({ label, value }),
);

export const getStatusConfig = (status: string) =>
  ENROLLMENT_STATUS_OPTIONS.find((o) => o.value === status) ?? {
    label: status,
    value: status,
    badge: "outline" as const,
    dot: "bg-slate-400",
  };
export const formatDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("es-EC") : "—";
