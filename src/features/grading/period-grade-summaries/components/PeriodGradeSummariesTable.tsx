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
import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  PeriodGradeSummaryListParamsT,
  PeriodGradeSummaryOrderingT,
  PeriodGradeSummaryT,
} from "../period-grade-summaries.types";

const OrderingOptions: { label: string; value: PeriodGradeSummaryOrderingT }[] =
  [
    { label: "Promedio (asc)", value: "final_avg_truncated" },
    { label: "Promedio (desc)", value: "-final_avg_truncated" },
    { label: "Creado (asc)", value: "created_at" },
    { label: "Creado (desc)", value: "-created_at" },
  ];

interface Props {
  periodGradeSummaries: PeriodGradeSummaryT[];
  totalCount: number;
  isLoading: boolean;
  loadPeriodGradeSummaries: (params?: PeriodGradeSummaryListParamsT) => void;
  onEdit: (entity: PeriodGradeSummaryT) => void;
  onView: (entity: PeriodGradeSummaryT) => void;
  onDelete: (entity: PeriodGradeSummaryT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const PeriodGradeSummariesTable: React.FC<Props> = ({
  periodGradeSummaries,
  totalCount,
  isLoading,
  loadPeriodGradeSummaries,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<PeriodGradeSummaryOrderingT>(
    "-final_avg_truncated",
  );
  const [hasSearched, setHasSearched] = useState(false);
  const [periodFilter, setPeriodFilter] = useState<number | 0>(0);

  const [schoolYearFilter, setSchoolYearFilter] = useState<number | undefined>(undefined);
  const { allSchoolYearOptions, activeSchoolYearId } = useSchoolYearOptions(false);
  const { academicPeriodOptions, activeAcademicPeriodId } = useAcademicPeriodOptions(false, schoolYearFilter);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const yearPreset = useRef(false);
  const periodPreset = useRef(false);

  const buildFilters = useCallback(() => {
    const filters: Record<string, string | number | boolean> = {};
    if (periodFilter) filters.academic_period = periodFilter;
    return Object.keys(filters).length > 0 ? filters : undefined;
  }, [periodFilter]);

  const fetchData = useCallback(
    (options?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: PeriodGradeSummaryOrderingT;
      filters?: Record<string, string | number | boolean>;
    }) => {
      loadPeriodGradeSummaries({
        page: options?.page ?? page,
        pageSize: options?.pageSize ?? pageSize,
        search:
          options?.search !== undefined ? options.search : search || undefined,
        ordering: options?.ordering ?? ordering,
        filters: options?.filters ?? buildFilters(),
      });
    },
    [loadPeriodGradeSummaries, page, pageSize, search, ordering, buildFilters],
  );

  useEffect(() => {
    if (yearPreset.current) return;
    if (!activeSchoolYearId) return;
    yearPreset.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchoolYearFilter(activeSchoolYearId);
    fetchData({ page: 1 });
  }, [activeSchoolYearId, fetchData]);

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
      const newOrdering = option.value as PeriodGradeSummaryOrderingT;
      setOrdering(newOrdering);
      setPage(1);
      fetchData({ page: 1, ordering: newOrdering });
    },
    [fetchData],
  );

  const handleSchoolYearChange = useCallback(
    (option: SelectOptionT) => {
      const parsed = option.value ? Number(option.value) : undefined;
      setSchoolYearFilter(parsed);
      setPeriodFilter(0);
      setPage(1);
      fetchData({ page: 1, filters: { academic_period: 0 } });
    },
    [fetchData],
  );

  const handlePeriodChange = useCallback((option: SelectOptionT) => {
    setPeriodFilter(Number(option.value) || 0);
    setPage(1);
  }, []);

  useEffect(() => {
    fetchData({ page: 1 });
  }, [periodFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (periodPreset.current) return;
    if (!activeAcademicPeriodId) return;
    periodPreset.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPeriodFilter(activeAcademicPeriodId);
    fetchData({
      page: 1,
      filters: { academic_period: activeAcademicPeriodId },
    });
  }, [activeAcademicPeriodId, fetchData]);

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<PeriodGradeSummaryT>[] = [
    {
      key: "enrollment_name",
      label: "Estudiante",
      className: tableFirstColumnClassname,
    },
    {
      key: "subject_offering_name",
      label: "Oferta",
      className: tableColumnsClassname,
    },
    {
      key: "academic_period_name",
      label: "Período",
      className: tableColumnsClassname,
    },
    {
      key: "final_avg_truncated",
      label: "Promedio",
      className: tableColumnsClassname,
      render: (entity) => (
        <Badge
          variant={
            entity.final_avg_truncated >= 7
              ? "default"
              : entity.final_avg_truncated >= 5
                ? "secondary"
                : "destructive"
          }
        >
          {entity.final_avg_truncated}
        </Badge>
      ),
    },
    {
      key: "is_failing",
      label: "Recupera",
      className: tableColumnsClassname,
      render: (entity) =>
        entity.is_failing ? (
          <Badge variant="destructive">Sí</Badge>
        ) : (
          <Badge variant="outline">No</Badge>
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
          placeholder="Filtrar..."
        />
        <CustomSelect
          name="filter-school-year"
          label=""
          placeholder="Año lectivo"
          value={schoolYearFilter ? String(schoolYearFilter) : ""}
          options={[{ label: "Todos", value: "" } as SelectOptionT, ...allSchoolYearOptions.map((o) => ({ label: o.label, value: o.value } as SelectOptionT))]}
          onChange={handleSchoolYearChange}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-period"
          label=""
          placeholder="Todos los períodos"
          value={periodFilter || ""}
          options={[{ label: "Todos", value: "" }, ...academicPeriodOptions]}
          onChange={handlePeriodChange}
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

      <CustomTable<PeriodGradeSummaryT>
        data={periodGradeSummaries}
        columns={columns}
        isLoading={isLoading && periodGradeSummaries.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron resúmenes con los filtros"
            : "No se encontraron resúmenes de calificaciones"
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
