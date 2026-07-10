export const tableFirstColumnClassname = {
  th: "py-3.5 pl-4 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary",
  td: "whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-text",
};

export const tableColumnsClassname = {
  th: "px-3 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary",
  td: "whitespace-nowrap px-3 py-4 text-sm text-text-secondary",
};

export const tableClassname = {
  container: " border border-border bg-surface shadow-sm",
  table: "min-w-full divide-y divide-border",
  thead: "bg-surface-secondary",
  trHead: "divide-x divide-border-soft",
  tbody: "divide-y divide-border-soft",
  trBody: "transition-colors hover:bg-muted",
  notFound: "px-6 py-12 text-center text-sm text-text-secondary",
  actions:
    "py-3.5 pr-4 pl-3 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary",
};

export const inputClassname = {
  container: "w-full",
  label: "block text-sm font-medium text-text mb-1.5",
  input:
    "block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-muted",
  error: "mt-1 text-xs text-danger",
};

export const checkboxClassname = {
  container: "flex items-center gap-2",
  checkbox: "size-4 rounded border-border text-primary focus:ring-primary",
  label: "text-sm font-medium text-text cursor-pointer",
};

export const selectClassname = {
  container: "w-full",
  label: "block text-sm font-medium text-text mb-1.5",
  select:
    "block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary",
  error: "mt-1 text-xs text-danger",
};

export const filterSelectClassname = {
  container: "min-w-40",
  label: "mb-1 block text-xs font-medium text-text-secondary",
  select:
    "block w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary",
};
