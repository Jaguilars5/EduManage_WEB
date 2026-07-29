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

import { useEnrollmentFilterCatalogs } from "../enrollments.options";
import { formatDate, getStatusConfig } from "../enrollments.utils";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  EnrollmentListParamsT,
  EnrollmentOrderingT,
  EnrollmentT,
} from "../enrollments.types";

const ORDERING_OPTIONS: { label: string; value: EnrollmentOrderingT }[] = [
  { label: "Estudiante (A-Z)", value: "student_name" },
  { label: "Estudiante (Z-A)", value: "-student_name" },
  { label: "Curso (A-Z)", value: "section_name" },
  { label: "Curso (Z-A)", value: "-section_name" },
  { label: "Fecha (asc)", value: "enrollment_date" },
  { label: "Fecha (desc)", value: "-enrollment_date" },
  { label: "Estado", value: "enrollment_status" },
  { label: "Estado (desc)", value: "-enrollment_status" },
];

type Props = {
  enrollments: EnrollmentT[];
  totalCount: number;
  isLoading: boolean;
  loadEnrollments: (p?: EnrollmentListParamsT) => void;
  onEdit: (e: EnrollmentT) => void;
  onView: (e: EnrollmentT) => void;
  onDelete: (e: EnrollmentT) => void;
};

export const EnrollmentsTable = ({
  enrollments,
  totalCount,
  isLoading,
  loadEnrollments,
  onEdit,
  onView,
  onDelete,
}: Props) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<EnrollmentOrderingT>("student_name");
  const [hasSearched, setHasSearched] = useState(false);
  const [sectionFilter, setSectionFilter] = useState<number | 0>(0);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [studentFilter, setStudentFilter] = useState<number | 0>(0);
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(undefined);
  const { sectionOptions, studentOptions, statusOptions } =
    useEnrollmentFilterCatalogs();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const buildFilters = useCallback(() => {
    const f: Record<string, string | number | boolean> = {};
    if (sectionFilter) f.section = sectionFilter;
    if (statusFilter) f.enrollment_status = statusFilter;
    if (studentFilter) f.student = studentFilter;
    if (isActiveFilter !== undefined) f.is_active = isActiveFilter;
    return Object.keys(f).length > 0 ? f : undefined;
  }, [sectionFilter, statusFilter, studentFilter, isActiveFilter]);
  const fetchData = useCallback(
    (o?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: EnrollmentOrderingT;
      filters?: Record<string, string | number | boolean>;
    }) => {
      loadEnrollments({
        page: o?.page ?? page,
        pageSize: o?.pageSize ?? pageSize,
        search: o?.search !== undefined ? o.search : search || undefined,
        ordering: o?.ordering ?? ordering,
        filters: o?.filters ?? buildFilters(),
      });
    },
    [loadEnrollments, page, pageSize, search, ordering, buildFilters],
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
      const n = e.target.value as EnrollmentOrderingT;
      setOrdering(n);
      setPage(1);
      fetchData({ page: 1, ordering: n });
    },
    [fetchData],
  );
  const handleSectionChange = useCallback((o: SelectOptionT) => {
    setSectionFilter(Number(o.value) || 0);
    setPage(1);
  }, []);
  const handleStatusChange = useCallback((o: SelectOptionT) => {
    setStatusFilter(o.value as string);
    setPage(1);
  }, []);
  const handleStudentChange = useCallback((o: SelectOptionT) => {
    setStudentFilter(Number(o.value) || 0);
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
  }, [sectionFilter, statusFilter, studentFilter, isActiveFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasNextPage = totalCount > page * pageSize;
  const cols: TableColumnProps<EnrollmentT>[] = [
    {
      key: "student_name",
      label: "Estudiante",
      className: tableFirstColumnClassname,
    },
    { key: "section_name", label: "Curso", className: tableColumnsClassname },
    {
      key: "enrollment_date",
      label: "Fecha Matrícula",
      className: tableColumnsClassname,
      render: (e) => <span>{formatDate(e.enrollment_date)}</span>,
    },
    {
      key: "enrollment_status",
      label: "Estado",
      className: tableColumnsClassname,
      render: (e) => {
        const cfg = getStatusConfig(e.enrollment_status);
        return (
          <Badge variant={cfg.badge as "default" | "secondary" | "outline"}>
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: "is_active",
      label: "Activo",
      className: tableColumnsClassname,
      render: (item) =>
        item.is_active ? (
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
          placeholder="Filtrar matrículas..."
        />
        <CustomSelect
          name="filter-section"
          label=""
          placeholder="Todos los cursos"
          value={sectionFilter}
          options={sectionOptions}
          onChange={handleSectionChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-status"
          label=""
          placeholder="Todos los estados"
          value={statusFilter}
          options={statusOptions}
          onChange={handleStatusChange}
          className={filterSelectClassname}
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
      <CustomTable<EnrollmentT>
        data={enrollments}
        columns={cols}
        isLoading={isLoading && enrollments.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron matrículas con los filtros"
            : "No se encontraron matrículas"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando..."
        rowActions={(e) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(e)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Ver"
            >
              <Eye className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(e)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Editar"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(e)}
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
