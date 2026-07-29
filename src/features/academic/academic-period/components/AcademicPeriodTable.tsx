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
  AcademicPeriodListParamsT,
  AcademicPeriodOrderingT,
  AcademicPeriodT,
} from "../academic-period.types";

const OrderingOptions: { label: string; value: AcademicPeriodOrderingT }[] = [
  { label: "Nombre (A-Z)", value: "name" },
  { label: "Nombre (Z-A)", value: "-name" },
  { label: "Inicio (asc)", value: "start_date" },
  { label: "Inicio (desc)", value: "-start_date" },
  { label: "Fin (asc)", value: "end_date" },
  { label: "Fin (desc)", value: "-end_date" },
  { label: "Peso (asc)", value: "year_weight" },
  { label: "Peso (desc)", value: "-year_weight" },
];

interface AcademicPeriodTableProps {
  academicPeriods: AcademicPeriodT[];
  totalCount: number;
  isLoading: boolean;
  loadAcademicPeriods: (params?: AcademicPeriodListParamsT) => void;
  schoolYearOptions: { label: string; value: string }[];
  periodTypeOptions: { label: string; value: string }[];
  defaultSchoolYearId?: number;
  onEdit: (academicPeriod: AcademicPeriodT) => void;
  onView: (academicPeriod: AcademicPeriodT) => void;
  onDelete: (academicPeriod: AcademicPeriodT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const AcademicPeriodTable: React.FC<AcademicPeriodTableProps> = ({
  academicPeriods,
  totalCount,
  isLoading,
  loadAcademicPeriods,
  schoolYearOptions,
  periodTypeOptions,
  defaultSchoolYearId,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<AcademicPeriodOrderingT>("name");
  const [schoolYear, setSchoolYear] = useState<number | undefined>(undefined);
  const [periodType, setPeriodType] = useState<number | undefined>(undefined);
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [hasSearched, setHasSearched] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const initialExecuted = useRef(false);

  const buildFilters = useCallback(
    (overrides?: {
      school_year?: number;
      period_type?: number;
      is_active?: boolean;
    }): AcademicPeriodListParamsT["filters"] => {
      const nextSchoolYear =
        overrides?.school_year !== undefined
          ? overrides.school_year
          : schoolYear;
      const nextPeriodType =
        overrides?.period_type !== undefined
          ? overrides.period_type
          : periodType;
      const nextActive =
        overrides?.is_active !== undefined
          ? overrides.is_active
          : isActiveFilter;
      const filters: NonNullable<AcademicPeriodListParamsT["filters"]> = {};
      if (nextSchoolYear) filters.school_year = nextSchoolYear;
      if (nextPeriodType) filters.period_type = nextPeriodType;
      if (nextActive !== undefined) filters.is_active = nextActive;
      return Object.keys(filters).length > 0 ? filters : undefined;
    },
    [schoolYear, periodType, isActiveFilter],
  );

  const fetchData = useCallback(
    (params?: AcademicPeriodListParamsT) => {
      loadAcademicPeriods(params);
    },
    [loadAcademicPeriods],
  );

  useEffect(() => {
    if (initialExecuted.current) return;
    if (defaultSchoolYearId === undefined) return;
    initialExecuted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchoolYear(defaultSchoolYearId);
    fetchData({
      page: 1,
      pageSize,
      filters: { school_year: defaultSchoolYearId },
    });
  }, [defaultSchoolYearId, fetchData, pageSize]);

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearch(value);
      setPage(1);
      setHasSearched(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData({
          page: 1,
          pageSize,
          search: value || undefined,
          ordering,
          filters: buildFilters(),
        });
      }, 400);
    },
    [fetchData, pageSize, ordering, buildFilters],
  );

  const handleOrdering = useCallback(
    (value: AcademicPeriodOrderingT) => {
      setOrdering(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        search: search || undefined,
        ordering: value,
        filters: buildFilters(),
      });
    },
    [fetchData, pageSize, search, buildFilters],
  );

  const handleSchoolYearChange = useCallback(
    (value: number | undefined) => {
      setSchoolYear(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        search: search || undefined,
        ordering,
        filters: buildFilters({ school_year: value }),
      });
    },
    [fetchData, pageSize, search, ordering, buildFilters],
  );

  const handlePeriodTypeChange = useCallback(
    (value: number | undefined) => {
      setPeriodType(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        search: search || undefined,
        ordering,
        filters: buildFilters({ period_type: value }),
      });
    },
    [fetchData, pageSize, search, ordering, buildFilters],
  );

  const handleIsActiveChange = useCallback(
    (value: string) => {
      const parsed = value === "" ? undefined : value === "true";
      setIsActiveFilter(parsed);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        search: search || undefined,
        ordering,
        filters: buildFilters({ is_active: parsed }),
      });
    },
    [fetchData, pageSize, search, ordering, buildFilters],
  );

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<AcademicPeriodT>[] = [
    {
      key: "name",
      label: "Periodo",
      className: tableFirstColumnClassname,
      render: (p) => <span>{p.name}</span>,
    },
    {
      key: "period_type_name",
      label: "Tipo",
      className: tableColumnsClassname,
      render: (p) => <span>{p.period_type_name}</span>,
    },
    {
      key: "school_year_name",
      label: "Año Escolar",
      className: tableColumnsClassname,
    },
    {
      key: "start_date",
      label: "Inicio",
      className: tableColumnsClassname,
    },
    {
      key: "end_date",
      label: "Fin",
      className: tableColumnsClassname,
    },
    {
      key: "is_active",
      label: "Estado",
      className: tableColumnsClassname,
      render: (p) =>
        p.is_active ? (
          <Badge variant="default">Activo</Badge>
        ) : (
          <Badge variant="outline">Inactivo</Badge>
        ),
    },
  ];

  return (
    <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearch}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar periodos..."
        />

        <CustomSelect
          name="school_year"
          label=""
          placeholder="Año escolar"
          value={schoolYear ? String(schoolYear) : ""}
          options={[{ label: "Todos", value: "" }, ...schoolYearOptions]}
          onChange={(option) =>
            handleSchoolYearChange(
              option.value ? Number(option.value) : undefined,
            )
          }
          className={filterSelectClassname}
        />

        <CustomSelect
          name="period_type"
          label=""
          placeholder="Tipo de periodo"
          value={periodType ? String(periodType) : ""}
          options={[{ label: "Todos", value: "" }, ...periodTypeOptions]}
          onChange={(option) =>
            handlePeriodTypeChange(
              option.value ? Number(option.value) : undefined,
            )
          }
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

        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por"
          value={ordering}
          options={OrderingOptions}
          onChange={(option) =>
            handleOrdering(option.value as AcademicPeriodOrderingT)
          }
          className={filterSelectClassname}
        />
      </div>

      <CustomTable<AcademicPeriodT>
        data={academicPeriods}
        columns={columns}
        isLoading={isLoading && academicPeriods.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron periodos con los filtros aplicados"
            : "No se encontraron periodos academicos"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando periodos academicos..."
        rowActions={(p) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(p)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-secondary transition-colors hover:bg-muted hover:text-text"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(p)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-secondary transition-colors hover:bg-muted hover:text-text"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(p)}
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
        onPageChange={(newPage) => {
          setPage(newPage);
          fetchData({
            page: newPage,
            pageSize,
            search: search || undefined,
            ordering,
            filters: buildFilters(),
          });
        }}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
          fetchData({
            page: 1,
            pageSize: newSize,
            search: search || undefined,
            ordering,
            filters: buildFilters(),
          });
        }}
      />
    </div>
  );
};
