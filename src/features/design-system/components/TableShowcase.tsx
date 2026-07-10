import { memo } from "react";

const TABLE_COLUMNS = ["Nombre", "Email", "Rol", "Estado"];

const TABLE_DATA = [
  {
    name: "Juan Perez",
    email: "juan@ejemplo.com",
    role: "Docente",
    status: "Activo",
  },
  {
    name: "Maria Gomez",
    email: "maria@ejemplo.com",
    role: "Director",
    status: "Activo",
  },
  {
    name: "Carlos Lopez",
    email: "carlos@ejemplo.com",
    role: "Estudiante",
    status: "Inactivo",
  },
];

function TableBase({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-border bg-surface shadow-sm rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-surface-secondary">
          <tr className="divide-x divide-border/50">
            {TABLE_COLUMNS.map((col) => (
              <th
                key={col}
                className="px-3 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        {children}
      </table>
    </div>
  );
}

export const TableShowcase = memo(function TableShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Tablas</h2>
      <div className="space-y-8">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Default
          </h3>
          <TableBase>
            <tbody className="divide-y divide-border">
              {TABLE_DATA.map((row) => (
                <tr
                  key={row.name}
                  className="transition-colors hover:bg-surface-secondary"
                >
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-text">
                    {row.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-text-secondary">
                    {row.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-text-secondary">
                    {row.role}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm">
                    <span className="inline-flex items-center rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-success">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableBase>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Loading Skeleton
          </h3>
          <TableBase>
            <tbody className="divide-y divide-border">
              {Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  {TABLE_COLUMNS.map((col) => (
                    <td key={col} className="px-3 py-4">
                      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </TableBase>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Empty
          </h3>
          <TableBase>
            <tbody>
              <tr>
                <td
                  colSpan={TABLE_COLUMNS.length}
                  className="px-6 py-12 text-center text-sm text-text-secondary"
                >
                  No hay resultados disponibles
                </td>
              </tr>
            </tbody>
          </TableBase>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Error
          </h3>
          <div className="border border-danger/30 bg-danger-bg rounded-lg p-6 text-center">
            <p className="text-sm font-medium text-danger">
              Error al cargar los datos
            </p>
            <p className="text-xs text-danger/80 mt-1">
              Ocurrio un error al obtener la informacion. Intente nuevamente.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
