import { useCallback, useEffect, useRef, useState } from "react";

import {
    tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { SearchInput } from "@shared/components/Form";
import { CustomSelect } from "@shared/components/Form/CustomSelect/CustomSelect";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";

import {
    alertTypeLabels, alertTypeOptions, attendedOptions, orderingOptions, urgencyLabels,
    urgencyOptions
} from "../early-alerts.options";

import type { TableColumnProps } from "@shared/components/Table";
import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type {
  AlertTypeT,
  EarlyAlertFiltersT,
  EarlyAlertListParamsT,
  EarlyAlertOrderingT,
  EarlyAlertT,
  UrgencyLevelT,
} from "../early-alerts.types";

const selectClassNames = {
  container: "min-w-40",
  label: "mb-1 block text-xs font-medium text-text-secondary",
  select:
    "block w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary",
};

type EarlyAlertTableProps = {
  data: EarlyAlertT[];
  isLoading: boolean;
  loadData: (params?: EarlyAlertListParamsT) => void;
  onView?: (entity: EarlyAlertT) => void;
  onDelete?: (entity: EarlyAlertT) => void;
  onMarkAttended?: (entity: EarlyAlertT) => void;
  canDelete?: boolean;
};

const urgencyColor = (level: string | null): string => {
  const colors: Record<string, string> = {
    low: "bg-info-bg text-info",
    medium: "bg-warning-bg text-warning",
    high: "bg-urgency-high-bg text-urgency-high",
    critical: "bg-danger-bg text-danger",
  };
  return colors[level ?? ""] || "bg-muted text-text-secondary";
};

export const EarlyAlertTable = ({
  data,
  isLoading,
  loadData,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onView: _onView,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onDelete: _onDelete,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onMarkAttended: _onMarkAttended,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  canDelete: _canDelete,
}: EarlyAlertTableProps) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<string>("-detected_at");
  const [hasSearched, setHasSearched] = useState(false);
  const [attendedFilter, setAttendedFilter] = useState<string>("");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("");
  const [alertTypeFilter, setAlertTypeFilter] = useState<string>("");
  const [periodFilter, setPeriodFilter] = useState<number | "">("");
  const [schoolYearFilter, setSchoolYearFilter] = useState<number | undefined>(undefined);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const yearPreset = useRef(false);
  const periodPreset = useRef(false);
  const { allSchoolYearOptions, activeSchoolYearId } = useSchoolYearOptions(false);
  const { academicPeriodOptions, activeAcademicPeriodId } = useAcademicPeriodOptions(false, schoolYearFilter);

  const buildFilters = useCallback((): EarlyAlertFiltersT | undefined => {
    const f: EarlyAlertFiltersT = {};
    if (attendedFilter !== "") f.attended = attendedFilter === "true";
    if (urgencyFilter !== "") f.urgency_level = urgencyFilter as UrgencyLevelT;
    if (alertTypeFilter !== "") f.alert_type = alertTypeFilter as AlertTypeT;
    if (periodFilter !== "") f.academic_period = Number(periodFilter);
    return Object.keys(f).length > 0 ? f : undefined;
  }, [attendedFilter, urgencyFilter, alertTypeFilter, periodFilter]);

  const fetchData = useCallback(
    (overrides?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: EarlyAlertOrderingT;
      filters?: EarlyAlertFiltersT;
    }) => {
      loadData({
        page: overrides?.page ?? page,
        pageSize: overrides?.pageSize ?? pageSize,
        search:
          overrides?.search !== undefined
            ? overrides.search
            : search || undefined,
        ordering:
          overrides?.ordering ??
          (ordering ? (ordering as EarlyAlertOrderingT) : undefined),
        filters: overrides?.filters ?? buildFilters(),
      });
    },
    [loadData, page, pageSize, search, ordering, buildFilters],
  );

  useEffect(() => {
    if (yearPreset.current) return;
    if (!activeSchoolYearId) return;
    yearPreset.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchoolYearFilter(activeSchoolYearId);
    fetchData({ page: 1 });
  }, [activeSchoolYearId, fetchData]);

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

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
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
    (opt: SelectOptionT) => {
      const newOrdering = opt.value as string;
      setOrdering(newOrdering);
      setPage(1);
      fetchData({
        page: 1,
        ordering: newOrdering
          ? (newOrdering as EarlyAlertOrderingT)
          : undefined,
      });
    },
    [fetchData],
  );

  const makeSelectHandler =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (opt: SelectOptionT) => {
      setter(opt.value as string);
      setPage(1);
      fetchData({ page: 1 });
    };
  const makeNumberHandler =
    (setter: React.Dispatch<React.SetStateAction<number | "">>) =>
    (opt: SelectOptionT) => {
      setter(opt.value ? (Number(opt.value) as typeof periodFilter) : "");
      setPage(1);
      fetchData({ page: 1 });
    };

  const handleSchoolYearChange = useCallback(
    (option: SelectOptionT) => {
      setSchoolYearFilter(option.value ? Number(option.value) : undefined);
      setPeriodFilter("");
      setPage(1);
      fetchData({ page: 1 });
    },
    [fetchData],
  );

  const hasNextPage = data.length >= pageSize;

  const columns: TableColumnProps<EarlyAlertT>[] = [
    {
      key: "enrollment_name",
      label: "Estudiante",
      className: tableFirstColumnClassname,
      render: (p) => <span className="font-medium">{p.enrollment_name}</span>,
    },
    {
      key: "alert_type",
      label: "Tipo",
      className: tableColumnsClassname,
      render: (p) => (
        <span>
          {alertTypeLabels[p.alert_type ?? ""] ?? p.alert_type ?? "—"}
        </span>
      ),
    },
    {
      key: "urgency_level",
      label: "Urgencia",
      className: tableColumnsClassname,
      render: (p) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${urgencyColor(p.urgency_level)}`}
        >
          {urgencyLabels[p.urgency_level ?? ""] ?? p.urgency_level ?? "—"}
        </span>
      ),
    },
    {
      key: "academic_period_name",
      label: "Período",
      className: tableColumnsClassname,
    },
    {
      key: "attended",
      label: "Estado",
      className: tableColumnsClassname,
      render: (p) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${p.attended ? "bg-success-bg text-success" : "bg-warning-bg text-warning"}`}
        >
          <span
            className={`size-1.5 rounded-full ${p.attended ? "bg-success" : "bg-warning"}`}
          />
          {p.attended ? "Atendida" : "Pendiente"}
        </span>
      ),
    },
  ];

  return (
    <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-end gap-3 border-b border-border bg-surface-secondary px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearchChange}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder="Filtrar alertas..."
        />
        <CustomSelect
          name="filter-school-year"
          label="Año Lectivo"
          placeholder="Seleccionar año"
          value={schoolYearFilter ? String(schoolYearFilter) : ""}
          options={[{ label: "Todos", value: "" } as SelectOptionT, ...allSchoolYearOptions.map((o) => ({ label: o.label, value: o.value } as SelectOptionT))]}
          onChange={handleSchoolYearChange}
          className={selectClassNames}
        />
        <CustomSelect
          name="filter-period"
          placeholder="Período"
          value={periodFilter}
          options={academicPeriodOptions}
          onChange={makeNumberHandler(setPeriodFilter)}
          className={selectClassNames}
        />
        <CustomSelect
          name="filter-type"
          placeholder="Tipo"
          value={alertTypeFilter}
          options={alertTypeOptions}
          onChange={makeSelectHandler(setAlertTypeFilter)}
          className={selectClassNames}
        />
        <CustomSelect
          name="filter-urgency"
          placeholder="Urgencia"
          value={urgencyFilter}
          options={urgencyOptions}
          onChange={makeSelectHandler(setUrgencyFilter)}
          className={selectClassNames}
        />
        <CustomSelect
          name="filter-attended"
          placeholder="Estado"
          value={attendedFilter}
          options={attendedOptions}
          onChange={makeSelectHandler(setAttendedFilter)}
          className={selectClassNames}
        />
        <CustomSelect
          name="filter-ordering"
          placeholder="Ordenar por"
          value={ordering}
          options={orderingOptions}
          onChange={handleOrderingChange}
          className={selectClassNames}
        />
      </div>

      <CustomTable<EarlyAlertT>
        data={data}
        columns={columns}
        isLoading={isLoading && data.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron alertas con los filtros aplicados"
            : "No se encontraron alertas tempranas"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando alertas..."
        // rowActions={(p) => (
        //   <div className="flex items-center justify-end gap-1">
        //     <button type="button" onClick={() => onView(p)} className="inline-flex items-center justify-center rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600" title="Ver detalle"><Eye className="size-4" /></button>
        //     {!p.attended && (
        //       <button type="button" onClick={() => onMarkAttended(p)} className="inline-flex items-center justify-center rounded-md p-2 text-emerald-400 transition-colors hover:bg-emerald-50 hover:text-emerald-600" title="Marcar como atendida"><CheckCircle className="size-4" /></button>
        //     )}
        //     <button type="button" onClick={() => onEdit(p)} className="inline-flex items-center justify-center rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600" title="Editar"><Pencil className="size-4" /></button>
        //     <button type="button" onClick={() => onDelete(p)} className="inline-flex items-center justify-center rounded-md p-2 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600" title="Desactivar"><Trash2 className="size-4" /></button>
        //   </div>
        // )}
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
