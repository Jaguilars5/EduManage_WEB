export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatPercent(v: number | undefined | null): string {
  return v !== undefined && v !== null ? `${v.toFixed(1)}%` : "—";
}

export function formatNumber(v: number | undefined | null): string {
  return v !== undefined && v !== null ? v.toLocaleString("es-EC") : "—";
}

export function formatISODate(iso: string | null | undefined): string {
  return iso
    ? new Date(iso).toLocaleDateString("es-EC", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "—";
}
