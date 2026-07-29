import { Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { SearchInput } from "@shared/components/Form";
import { CustomSelect } from "@shared/components/Form/CustomSelect/CustomSelect";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  TeacherListParamsT,
  TeacherOrderingT,
  TeacherT,
} from "../teachers.types";

const OrderingOptions: { label: string; value: TeacherOrderingT }[] = [
  { label: "Usuario (A-Z)", value: "username" },
  { label: "Usuario (Z-A)", value: "-username" },
  { label: "Creado (asc)", value: "created_at" },
  { label: "Creado (desc)", value: "-created_at" },
];

interface Props {
  data: TeacherT[];
  isLoading: boolean;
  loadData: (params?: TeacherListParamsT) => void;
  onEdit: (entity: TeacherT) => void;
  onView: (entity: TeacherT) => void;
  onDelete: (entity: TeacherT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const TeachersTable: React.FC<Props> = ({
  data = [],
  isLoading,
  loadData,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<TeacherOrderingT>("username");
  const [hasSearched, setHasSearched] = useState(false);
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(
    undefined,
  );

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetchData = useCallback(
    (overrides?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: TeacherOrderingT;
      filters?: { is_active?: boolean };
    }) => {
      const filters = overrides?.filters ?? (isActiveFilter !== undefined
        ? { is_active: isActiveFilter }
        : undefined);
      loadData({
        page: overrides?.page ?? page,
        pageSize: overrides?.pageSize ?? pageSize,
        search:
          overrides?.search !== undefined
            ? overrides.search
            : search || undefined,
        ordering: overrides?.ordering ?? ordering,
        ...(filters ? { filters } : {}),
      });
    },
    [loadData, page, pageSize, search, ordering, isActiveFilter],
  );

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setSearch(value);
      setPage(1);
      setHasSearched(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData({ page: 1, search: value || undefined });
      }, 400);
    },
    [fetchData],
  );

  const handleOrderingChange = useCallback(
    (option: SelectOptionT) => {
      const newOrdering = option.value as TeacherOrderingT;
      setOrdering(newOrdering);
      setPage(1);
      fetchData({ page: 1, ordering: newOrdering });
    },
    [fetchData],
  );

  const handleIsActiveChange = useCallback((option: SelectOptionT) => {
    const parsed = option.value === "" ? undefined : option.value === "true";
    setIsActiveFilter(parsed);
    setPage(1);
  }, []);

  useEffect(() => {
    fetchData({ page: 1, filters: isActiveFilter !== undefined ? { is_active: isActiveFilter } : undefined });
  }, [isActiveFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasNextPage = (data ?? []).length >= pageSize;

  const columns: TableColumnProps<TeacherT>[] = [
    { key: "username", label: "Usuario", className: tableFirstColumnClassname },
    {
      key: "names",
      label: "Nombres",
      className: tableColumnsClassname,
      render: (entity) => (
        <span>
          {entity.names} {entity.last_names}
        </span>
      ),
    },
    { key: "email", label: "Email", className: tableColumnsClassname },

    {
      key: "is_active",
      label: "Estado",
      className: tableColumnsClassname,
      render: (entity) =>
        entity.is_active ? (
          <Badge variant="default">Activo</Badge>
        ) : (
          <Badge variant="outline">Inactivo</Badge>
        ),
    },
  ];

  return (
    <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface-secondary px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearchChange}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar docentes..."
        />

        <CustomSelect
          name="filter-is_active"
          label=""
          placeholder="Estado"
          value={isActiveFilter === undefined ? "" : String(isActiveFilter)}
          options={[
            { label: "Todos", value: "" },
            { label: "Activos", value: "true" },
            { label: "Inactivos", value: "false" },
          ]}
          onChange={handleIsActiveChange}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por..."
          value={ordering}
          options={OrderingOptions.map((option) => ({
            label: option.label,
            value: option.value,
          }))}
          onChange={handleOrderingChange}
          className={filterSelectClassname}
        />
      </div>

      <CustomTable<TeacherT>
        data={data}
        columns={columns}
        isLoading={isLoading && data.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron docentes con los filtros aplicados"
            : "No se encontraron docentes"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando docentes..."
        rowActions={(entity) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(entity)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(entity)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(entity)}
                className="inline-flex items-center justify-center rounded-md p-2 text-danger/50 transition-colors hover:bg-danger-bg hover:text-danger"
                title="Eliminar"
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
        totalItems={data.length}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        onPageChange={(newPage) => {
          setPage(newPage);
          fetchData({ page: newPage });
        }}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
          fetchData({ page: 1, pageSize: newSize });
        }}
      />
    </div>
  );
};
