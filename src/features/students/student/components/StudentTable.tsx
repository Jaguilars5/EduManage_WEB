import { Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  filterSelectClassname,
  tableClassname,
  tableColumnsClassname,
  tableFirstColumnClassname,
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { SearchInput } from "@shared/components/Form";
import { CustomSelect } from "@shared/components/Form/CustomSelect/CustomSelect";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";
import { STATUS_OPTIONS } from "@shared/hooks/useStatusOptions";

import { useCityOptions } from "../hooks/useCityOptions";
import { useParishOptions } from "../hooks/useParishOptions";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  StudentListParamsT,
  StudentOrderingT,
  StudentT,
} from "../student.types";
const ORDERING_OPTIONS: { label: string; value: StudentOrderingT }[] = [
  { label: "Apellidos (A-Z)", value: "user__person__last_names" },
  { label: "Apellidos (Z-A)", value: "-user__person__last_names" },
  { label: "Estado", value: "is_active" },
  { label: "Estado (desc)", value: "-is_active" },
];
const SPECIAL_NEEDS_OPTIONS: SelectOptionT[] = [
  { label: "Todos", value: "" },
  { label: "Con necesidades especiales", value: "true" },
  { label: "Sin necesidades especiales", value: "false" },
];
type Props = {
  students: StudentT[];
  totalCount: number;
  isLoading: boolean;
  loadStudents: (p?: StudentListParamsT) => void;
  onEdit: (s: StudentT) => void;
  onView: (s: StudentT) => void;
  onDelete: (s: StudentT) => void;
};
export const StudentTable = ({
  students,
  totalCount,
  isLoading,
  loadStudents,
  onEdit,
  onView,
  onDelete,
}: Props) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<StudentOrderingT>(
    "user__person__last_names",
  );
  const [hasSearched, setHasSearched] = useState(false);
  const [isActiveFilter, setIsActiveFilter] = useState<string>("");
  const [cityFilter, setCityFilter] = useState<string>("");
  const [parishFilter, setParishFilter] = useState<string>("");
  const [hasSpecialNeedsFilter, setHasSpecialNeedsFilter] =
    useState<string>("");
  const currentAcademicYear = true;
  const { cityOptions } = useCityOptions();
  const { parishOptions } = useParishOptions(cityFilter);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fetchData = useCallback(
    (o?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: StudentOrderingT;
      is_active?: boolean;
      city?: number;
      parish?: number;
      has_special_needs?: boolean;
      current_academic_year?: boolean;
    }) => {
      loadStudents({
        page: o?.page ?? page,
        pageSize: o?.pageSize ?? pageSize,
        search: o?.search !== undefined ? o.search : search || undefined,
        ordering: o?.ordering ?? ordering,
        is_active:
          o?.is_active !== undefined
            ? o.is_active
            : isActiveFilter
              ? isActiveFilter === "active"
              : undefined,
        city:
          o?.city !== undefined
            ? o.city
            : cityFilter
              ? Number(cityFilter)
              : undefined,
        parish:
          o?.parish !== undefined
            ? o.parish
            : parishFilter
              ? Number(parishFilter)
              : undefined,
        has_special_needs:
          o?.has_special_needs !== undefined
            ? o.has_special_needs
            : hasSpecialNeedsFilter
              ? hasSpecialNeedsFilter === "true"
              : undefined,
        current_academic_year:
          o?.current_academic_year !== undefined
            ? o.current_academic_year
            : currentAcademicYear,
      });
    },
    [
      loadStudents,
      page,
      pageSize,
      search,
      ordering,
      isActiveFilter,
      cityFilter,
      parishFilter,
      hasSpecialNeedsFilter,
      currentAcademicYear,
    ],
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
      const n = e.target.value as StudentOrderingT;
      setOrdering(n);
      setPage(1);
      fetchData({ page: 1, ordering: n });
    },
    [fetchData],
  );
  const handleIsActiveChange = useCallback((o: SelectOptionT) => {
    setIsActiveFilter(o.value as string);
    setPage(1);
  }, []);
  useEffect(() => {
    fetchData({ page: 1 });
  }, [isActiveFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleCityChange = useCallback((o: SelectOptionT) => {
    setCityFilter(o.value as string);
    setParishFilter("");
    setPage(1);
  }, []);
  useEffect(() => {
    fetchData({ page: 1 });
  }, [cityFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleParishChange = useCallback((o: SelectOptionT) => {
    setParishFilter(o.value as string);
    setPage(1);
  }, []);
  useEffect(() => {
    fetchData({ page: 1 });
  }, [parishFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleSpecialNeedsChange = useCallback((o: SelectOptionT) => {
    setHasSpecialNeedsFilter(o.value as string);
    setPage(1);
  }, []);
  useEffect(() => {
    fetchData({ page: 1 });
  }, [hasSpecialNeedsFilter]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasNextPage = totalCount > page * pageSize;
  const cols: TableColumnProps<StudentT>[] = [
    {
      key: "full_name",
      label: "Nombre Completo",
      className: tableFirstColumnClassname,
    },
    {
      key: "primary_representative",
      label: "Representante",
      className: tableColumnsClassname,
      render: (s) =>
        s.primary_representative ? (
          <span className="text-sm text-text">
            {s.primary_representative.user_names}
            <span className="ml-1 text-xs text-text-secondary">
              ({s.primary_representative.kinship_name})
            </span>
          </span>
        ) : (
          <span className="text-sm text-text-muted">—</span>
        ),
    },
    {
      key: "has_special_needs",
      label: "Nec. Especiales",
      className: tableColumnsClassname,
      render: (s) =>
        s.has_special_needs ? (
          <Badge variant="default">Sí</Badge>
        ) : (
          <span className="text-sm text-text-muted">No</span>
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
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface-secondary px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearch}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar estudiantes..."
        />
        <CustomSelect
          name="filter-city"
          label=""
          placeholder="Ciudad"
          value={cityFilter}
          options={cityOptions}
          onChange={handleCityChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-parish"
          label=""
          placeholder="Parroquia"
          value={parishFilter}
          options={parishFilter && !cityFilter ? [] : parishOptions}
          onChange={handleParishChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-has_special_needs"
          label=""
          placeholder="Nec. Especiales"
          value={hasSpecialNeedsFilter}
          options={SPECIAL_NEEDS_OPTIONS}
          onChange={handleSpecialNeedsChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-is_active"
          label=""
          placeholder="Todos"
          value={isActiveFilter}
          options={STATUS_OPTIONS}
          onChange={handleIsActiveChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por..."
          value={ordering}
          options={ORDERING_OPTIONS}
          onChange={(o) =>
            handleOrdering({
              target: { value: o.value },
            } as React.ChangeEvent<HTMLSelectElement>)
          }
          className={filterSelectClassname}
        />
      </div>
      <CustomTable<StudentT>
        data={students}
        columns={cols}
        isLoading={isLoading && students.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron estudiantes con los filtros"
            : "No se encontraron estudiantes"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando..."
        rowActions={(s) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted transition-colors"
              title="Ver"
            >
              <Eye className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted transition-colors"
              title="Editar"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-danger/50 hover:bg-danger-bg transition-colors"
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
