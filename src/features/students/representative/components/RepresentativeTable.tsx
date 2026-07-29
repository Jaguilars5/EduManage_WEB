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

import { useStudentOptions } from "../../student/hooks/useStudentOptions";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  RepresentativeListParamsT,
  RepresentativeOrderingT,
  RepresentativeT,
} from "../representative.types";
const ORDERING_OPTIONS: { label: string; value: RepresentativeOrderingT }[] = [
  { label: "Nombres (A-Z)", value: "names" },
  { label: "Nombres (Z-A)", value: "-names" },
  { label: "Apellidos (A-Z)", value: "last_names" },
  { label: "Apellidos (Z-A)", value: "-last_names" },
  { label: "DNI (A-Z)", value: "dni" },
  { label: "DNI (Z-A)", value: "-dni" },
];
const IS_PRIMARY_OPTIONS: SelectOptionT[] = [
  { label: "Sí", value: "1" },
  { label: "No", value: "0" },
];
type Props = {
  representatives: RepresentativeT[];
  totalCount: number;
  isLoading: boolean;
  loadRepresentatives: (p?: RepresentativeListParamsT) => void;
  onEdit: (s: RepresentativeT) => void;
  onView: (s: RepresentativeT) => void;
  onDelete: (s: RepresentativeT) => void;
};
export const RepresentativeTable = ({
  representatives,
  totalCount,
  isLoading,
  loadRepresentatives,
  onEdit,
  onView,
  onDelete,
}: Props) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<RepresentativeOrderingT>("names");
  const [hasSearched, setHasSearched] = useState(false);
  const [studentFilter, setStudentFilter] = useState<number | 0>(0);
  const [isPrimaryFilter, setIsPrimaryFilter] = useState<string>("");
  const { studentOptions } = useStudentOptions();
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(
    undefined,
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const buildFilters = useCallback(() => {
    const f: Record<string, string | number | boolean> = {};
    if (studentFilter) f.student = studentFilter;
    if (isPrimaryFilter) f.is_primary = isPrimaryFilter === "1";
    if (isActiveFilter !== undefined) f.is_active = isActiveFilter;
    return Object.keys(f).length > 0 ? f : undefined;
  }, [studentFilter, isPrimaryFilter, isActiveFilter]);
  const fetchData = useCallback(
    (o?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: RepresentativeOrderingT;
      filters?: Record<string, string | number | boolean>;
    }) => {
      loadRepresentatives({
        page: o?.page ?? page,
        pageSize: o?.pageSize ?? pageSize,
        search: o?.search !== undefined ? o.search : search || undefined,
        ordering: o?.ordering ?? ordering,
        filters: o?.filters ?? buildFilters(),
      });
    },
    [loadRepresentatives, page, pageSize, search, ordering, buildFilters],
  );
  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      setSearch(v);
      setPage(1);
      setHasSearched(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData({ page: 1, search: v || undefined });
      }, 400);
    },
    [fetchData],
  );
  const handleOrdering = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const n = e.target.value as RepresentativeOrderingT;
      setOrdering(n);
      setPage(1);
      fetchData({ page: 1, ordering: n });
    },
    [fetchData],
  );
  const handleStudentChange = useCallback((o: SelectOptionT) => {
    setStudentFilter(Number(o.value) || 0);
    setPage(1);
  }, []);
  const handleIsPrimaryChange = useCallback((o: SelectOptionT) => {
    setIsPrimaryFilter(o.value as string);
    setPage(1);
  }, []);
  const handleIsActiveChange = useCallback(
    (value: string) => {
      const parsed = value === "" ? undefined : value === "true";
      setIsActiveFilter(parsed);
      setPage(1);
    },
    [],
  );
  useEffect(() => {
    fetchData({ page: 1 });
  }, [studentFilter, isPrimaryFilter, isActiveFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasNextPage = totalCount > page * pageSize;
  const cols: TableColumnProps<RepresentativeT>[] = [
    { key: "names", label: "Nombres", className: tableFirstColumnClassname },
    { key: "last_names", label: "Apellidos", className: tableColumnsClassname },
    { key: "dni", label: "DNI", className: tableColumnsClassname },
    { key: "email", label: "Email", className: tableColumnsClassname },
    { key: "phone", label: "Teléfono", className: tableColumnsClassname },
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
          placeholder="Filtrar representantes..."
        />
        <CustomSelect
          name="filter-student"
          label=""
          placeholder="Todos los estudiantes"
          value={studentFilter}
          options={studentOptions}
          onChange={handleStudentChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-is_primary"
          label=""
          placeholder="Todos"
          value={isPrimaryFilter}
          options={IS_PRIMARY_OPTIONS}
          onChange={handleIsPrimaryChange}
          className={filterSelectClassname}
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
        <select
          value={ordering}
          onChange={handleOrdering}
          className="block w-auto rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {ORDERING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <CustomTable<RepresentativeT>
        data={representatives}
        columns={cols}
        isLoading={isLoading && representatives.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron representantes con los filtros"
            : "No se encontraron representantes"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando..."
        rowActions={(s) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Ver"
            >
              <Eye className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Editar"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-danger/50 transition-colors hover:bg-danger-bg hover:text-danger"
              title="Desactivar"
            >
              <Trash2 className="size-4" />
            </button>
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
          fetchData({ page: np });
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
