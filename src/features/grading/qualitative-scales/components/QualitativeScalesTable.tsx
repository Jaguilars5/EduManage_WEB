import { Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { CustomSelect, SearchInput } from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";
import { STATUS_OPTIONS } from "@shared/hooks/useStatusOptions";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  QualitativeScaleListParamsT,
  QualitativeScaleOrderingT,
  QualitativeScaleT,
} from "../qualitative-scales.types";

const OrderingOptions: { label: string; value: QualitativeScaleOrderingT }[] = [
  { label: "Código (A-Z)", value: "code" },
  { label: "Código (Z-A)", value: "-code" },
  { label: "Nombre (A-Z)", value: "name" },
  { label: "Nombre (Z-A)", value: "-name" },
  { label: "Equivalencia (asc)", value: "numeric_equivalence" },
  { label: "Equivalencia (desc)", value: "-numeric_equivalence" },
];

interface Props {
  qualitativeScales: QualitativeScaleT[];
  totalCount: number;
  isLoading: boolean;
  loadQualitativeScales: (params?: QualitativeScaleListParamsT) => void;
  onEdit: (entity: QualitativeScaleT) => void;
  onView: (entity: QualitativeScaleT) => void;
  onDelete: (entity: QualitativeScaleT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const QualitativeScalesTable: React.FC<Props> = ({
  qualitativeScales,
  totalCount,
  isLoading,
  loadQualitativeScales,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<QualitativeScaleOrderingT>("code");
  const [hasSearched, setHasSearched] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const buildFilters = useCallback(() => {
    const f: { is_active?: boolean } = {};
    if (statusFilter === "active") f.is_active = true;
    else if (statusFilter === "inactive") f.is_active = false;
    return f;
  }, [statusFilter]);

  const fetchData = useCallback(
    (options?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: QualitativeScaleOrderingT;
      filters?: { is_active?: boolean };
    }) => {
      loadQualitativeScales({
        page: options?.page ?? page,
        pageSize: options?.pageSize ?? pageSize,
        search:
          options?.search !== undefined ? options.search : search || undefined,
        ordering: options?.ordering ?? ordering,
        filters: options?.filters ?? buildFilters(),
      });
    },
    [loadQualitativeScales, page, pageSize, search, ordering, buildFilters],
  );

  useEffect(() => {
    fetchData({ filters: buildFilters() });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchData({ page: 1 });
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = useCallback(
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

  const handleOrdering = useCallback(
    (option: SelectOptionT) => {
      const newOrdering = option.value as QualitativeScaleOrderingT;
      setOrdering(newOrdering);
      setPage(1);
      fetchData({ page: 1, ordering: newOrdering });
    },
    [fetchData],
  );

  const handleStatusFilter = useCallback((option: SelectOptionT) => {
    setStatusFilter(option.value as string);
    setPage(1);
  }, []);

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<QualitativeScaleT>[] = [
    { key: "code", label: "Código", className: tableFirstColumnClassname },
    { key: "name", label: "Nombre", className: tableColumnsClassname },
    {
      key: "description",
      label: "Descripción",
      className: tableColumnsClassname,
    },
    {
      key: "numeric_equivalence",
      label: "Equivalencia",
      className: tableColumnsClassname,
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
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface-secondary px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearch}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar escalas..."
        />
        <CustomSelect
          name="filter-status"
          label=""
          placeholder="Todos"
          value={statusFilter}
          options={[{ label: "Todos", value: "" }, ...STATUS_OPTIONS]}
          onChange={handleStatusFilter}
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
          onChange={handleOrdering}
          className={filterSelectClassname}
        />
      </div>

      <CustomTable<QualitativeScaleT>
        data={qualitativeScales}
        columns={columns}
        isLoading={isLoading && qualitativeScales.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron escalas con los filtros"
            : "No se encontraron escalas cualitativas"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando..."
        rowActions={(entity) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(entity)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Ver"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(entity)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(entity)}
                className="inline-flex items-center justify-center rounded-md p-2 text-danger/50 hover:bg-danger-bg"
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
        onPageChange={(newPage) => {
          setPage(newPage);
          fetchData({ page: newPage });
        }}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
          fetchData({ page: 1, pageSize: newSize });
        }}
        pageSizeOptions={[10, 25, 50]}
      />
    </div>
  );
};
