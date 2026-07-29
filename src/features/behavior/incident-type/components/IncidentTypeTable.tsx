import { Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { CustomSelect, SearchInput } from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import type { TableColumnProps } from "@shared/components/Table";
import type {
  IncidentTypeListParamsT,
  IncidentTypeOrderingT,
  IncidentTypeT,
} from "../incident-type.types";

const OrderingOptions: { label: string; value: IncidentTypeOrderingT }[] = [
  { label: "Nombre (A-Z)", value: "name" },
  { label: "Nombre (Z-A)", value: "-name" },
  { label: "Código (A-Z)", value: "code" },
  { label: "Código (Z-A)", value: "-code" },
];

interface IncidentTypeTableProps {
  incidentTypes: IncidentTypeT[];
  totalCount: number;
  isLoading: boolean;
  loadIncidentTypes: (params?: IncidentTypeListParamsT) => void;
  onEdit: (s: IncidentTypeT) => void;
  onView: (s: IncidentTypeT) => void;
  onDelete: (s: IncidentTypeT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const IncidentTypeTable: React.FC<IncidentTypeTableProps> = ({
  incidentTypes,
  totalCount,
  isLoading,
  loadIncidentTypes,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<IncidentTypeOrderingT>("name");
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const buildParams = useCallback(
    (overrides?: Partial<IncidentTypeListParamsT>): IncidentTypeListParamsT => {
      const filters: { is_active?: boolean } = {};
      const active = overrides?.filters?.is_active ?? isActiveFilter;
      if (active !== undefined) filters.is_active = active;

      return {
        page: overrides?.page ?? page,
        pageSize: overrides?.pageSize ?? pageSize,
        search: (overrides?.search ?? search) || undefined,
        ordering: overrides?.ordering ?? ordering,
        ...(Object.keys(filters).length > 0 && { filters }),
      };
    },
    [search, page, pageSize, ordering, isActiveFilter],
  );

  const fetchData = useCallback(
    (overrides?: Partial<IncidentTypeListParamsT>) => {
      loadIncidentTypes(buildParams(overrides));
    },
    [loadIncidentTypes, buildParams],
  );

  useEffect(() => {
    fetchData({ page: 1, pageSize });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      setSearch(v);
      setPage(1);
      setHasSearched(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData({ page: 1, pageSize, search: v || undefined });
      }, 400);
    },
    [fetchData, pageSize],
  );

  const handleOrdering = useCallback(
    (value: IncidentTypeOrderingT) => {
      setOrdering(value);
      setPage(1);
      fetchData({ page: 1, pageSize, ordering: value });
    },
    [fetchData, pageSize],
  );

  const handleIsActiveChange = useCallback(
    (value: string) => {
      const parsed = value === "" ? undefined : value === "true";
      setIsActiveFilter(parsed);
      setPage(1);
      fetchData({ filters: { is_active: parsed } });
    },
    [fetchData],
  );

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<IncidentTypeT>[] = [
    {
      key: "name",
      label: "Nombre",
      className: tableFirstColumnClassname,
      render: (s) => <span>{s.name}</span>,
    },
    {
      key: "description",
      label: "Descripción",
      className: tableColumnsClassname,
      render: (s) => (
        <span className="line-clamp-1 max-w-60 text-ellipsis">
          {s.description || "—"}
        </span>
      ),
    },
    {
      key: "is_active",
      label: "Estado",
      className: tableColumnsClassname,
      render: (s) =>
        s.is_active ? (
          <Badge variant="default">Activo</Badge>
        ) : (
          <Badge variant="outline">Inactivo</Badge>
        ),
    },
  ];

  return (
    <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearch}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar tipos..."
        />
        <CustomSelect
          name="is_active"
          label=""
          placeholder="Estado"
          value={isActiveFilter === undefined ? "" : String(isActiveFilter)}
          options={[
            { label: "Todos", value: "" },
            { label: "Activos", value: "true" },
            { label: "Inactivos", value: "false" },
          ]}
          onChange={(option) => handleIsActiveChange(option.value as string)}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por"
          value={ordering}
          options={OrderingOptions}
          onChange={(option) =>
            handleOrdering(option.value as IncidentTypeOrderingT)
          }
          className={filterSelectClassname}
        />
      </div>

      <CustomTable<IncidentTypeT>
        data={incidentTypes}
        columns={columns}
        isLoading={isLoading && incidentTypes.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron tipos con los filtros aplicados"
            : "No se encontraron tipos de incidente"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando tipos de incidente..."
        rowActions={(s) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(s)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(s)}
                className="inline-flex items-center justify-center rounded-md p-2 text-danger transition-colors hover:bg-danger-bg hover:text-danger"
                title="Desactivar"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
        )}
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalCount}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        onPageChange={(np) => {
          setPage(np);
          fetchData({ page: np, pageSize });
        }}
        onPageSizeChange={(ns) => {
          setPageSize(ns);
          setPage(1);
          fetchData({ page: 1, pageSize: ns });
        }}
      />
    </div>
  );
};
