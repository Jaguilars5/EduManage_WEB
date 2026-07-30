import { Eye, Pencil } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { CustomSelect, SearchInput } from "@shared/components/Form";
import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import type { TableColumnProps } from "@shared/components/Table";
import type {
  ConductIncidentListParamsT,
  ConductIncidentOrderingT,
  ConductIncidentT,
} from "../conduct-incident.types";

const OrderingOptions: { label: string; value: ConductIncidentOrderingT }[] = [
  { label: "Más reciente", value: "-incident_date" },
  { label: "Más antiguo", value: "incident_date" },
];

interface ConductIncidentTableProps {
  conductIncidents: ConductIncidentT[];
  totalCount: number;
  isLoading: boolean;
  loadConductIncidents: (params?: ConductIncidentListParamsT) => void;
  onEdit: (e: ConductIncidentT) => void;
  onView: (e: ConductIncidentT) => void;
  canEdit?: boolean;
  allEnrollmentOptions?: { label: string; value: string }[];
  defaultSchoolYearId?: number;
}

export const ConductIncidentTable: React.FC<ConductIncidentTableProps> = ({
  conductIncidents,
  totalCount,
  isLoading,
  loadConductIncidents,
  onEdit,
  onView,
  canEdit = true,
  allEnrollmentOptions = [],
  defaultSchoolYearId,
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] =
    useState<ConductIncidentOrderingT>("-incident_date");
  const [hasSearched, setHasSearched] = useState(false);
  const [enrollmentFilter, setEnrollmentFilter] = useState<
    number | undefined
  >(undefined);
  const [schoolYearFilter, setSchoolYearFilter] = useState<number | undefined>(
    defaultSchoolYearId,
  );
  const [periodFilter, setPeriodFilter] = useState<number | 0>(0);
  const { allSchoolYearOptions } = useSchoolYearOptions(false);
  const { academicPeriodOptions, activeAcademicPeriodId } =
    useAcademicPeriodOptions(false, schoolYearFilter);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const periodPreset = useRef(false);

  const buildFilters = useCallback(() => {
    const filters: {
      enrollment?: number;
      academic_period?: number;
      academic_period__school_year?: number;
    } = {};
    if (enrollmentFilter) filters.enrollment = enrollmentFilter;
    if (periodFilter) filters.academic_period = periodFilter;
    if (schoolYearFilter) filters.academic_period__school_year = schoolYearFilter;
    return filters;
  }, [enrollmentFilter, periodFilter, schoolYearFilter]);

  const fetchData = useCallback(
    (params?: ConductIncidentListParamsT) => {
      loadConductIncidents(params);
    },
    [loadConductIncidents],
  );

  useEffect(() => {
    fetchData({
      page: 1,
      pageSize,
      ordering,
      filters: buildFilters(),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!defaultSchoolYearId || schoolYearFilter) return;
    periodPreset.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchoolYearFilter(defaultSchoolYearId);
  }, [defaultSchoolYearId, schoolYearFilter]);

  useEffect(() => {
    if (periodPreset.current) return;
    if (!activeAcademicPeriodId) return;
    periodPreset.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPeriodFilter(activeAcademicPeriodId);
    fetchData({
      page: 1,
      pageSize,
      ordering,
      search: search || undefined,
      filters: {
        enrollment: enrollmentFilter || undefined,
        academic_period: activeAcademicPeriodId,
        academic_period__school_year: schoolYearFilter,
      },
    });
  }, [
    activeAcademicPeriodId,
    enrollmentFilter,
    fetchData,
    ordering,
    pageSize,
    schoolYearFilter,
    search,
  ]);

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      setSearch(v);
      setPage(1);
      setHasSearched(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData({
          page: 1,
          pageSize,
          search: v || undefined,
          ordering,
          filters: buildFilters(),
        });
      }, 400);
    },
    [fetchData, pageSize, ordering, buildFilters],
  );

  const handleOrdering = useCallback(
    (value: ConductIncidentOrderingT) => {
      setOrdering(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        ordering: value,
        search: search || undefined,
        filters: buildFilters(),
      });
    },
    [fetchData, pageSize, search, buildFilters],
  );

  const handleEnrollmentFilterChange = useCallback(
    (value: number) => {
      setEnrollmentFilter(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        ordering,
        search: search || undefined,
        filters: {
          enrollment: value || undefined,
          academic_period: periodFilter || undefined,
          academic_period__school_year: schoolYearFilter,
        },
      });
    },
    [fetchData, pageSize, ordering, periodFilter, schoolYearFilter, search],
  );

  const handleSchoolYearChange = useCallback(
    (value: string) => {
      const parsed = value ? Number(value) : undefined;
      periodPreset.current = false;
      setSchoolYearFilter(parsed);
      setPeriodFilter(0);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        ordering,
        search: search || undefined,
        filters: {
          enrollment: enrollmentFilter || undefined,
          academic_period__school_year: parsed,
        },
      });
    },
    [enrollmentFilter, fetchData, pageSize, ordering, search],
  );

  const handlePeriodFilterChange = useCallback(
    (value: number) => {
      setPeriodFilter(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        ordering,
        search: search || undefined,
        filters: {
          enrollment: enrollmentFilter || undefined,
          academic_period: value || undefined,
          academic_period__school_year: schoolYearFilter,
        },
      });
    },
    [enrollmentFilter, fetchData, pageSize, ordering, schoolYearFilter, search],
  );

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<ConductIncidentT>[] = [
    {
      key: "enrollment_name",
      label: "Estudiante",
      className: tableFirstColumnClassname,
      render: (e) => <span>{e.enrollment_name}</span>,
    },
    {
      key: "incident_type_name",
      label: "Tipo",
      className: tableColumnsClassname,
    },
    {
      key: "severity_name",
      label: "Severidad",
      className: tableColumnsClassname,
      render: (e) => (
        <Badge
          variant={
            e.severity_name?.toLowerCase().includes("alto")
              ? "destructive"
              : "secondary"
          }
        >
          {e.severity_name}
        </Badge>
      ),
    },
    { key: "incident_date", label: "Fecha", className: tableColumnsClassname },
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
          placeholder="Filtrar incidentes..."
        />
        <CustomSelect
          name="filter-enrollment"
          label=""
          placeholder="Todos los estudiantes"
          value={enrollmentFilter ?? ""}
          options={[{ label: "Todos", value: "" }, ...allEnrollmentOptions]}
          onChange={(option) =>
            handleEnrollmentFilterChange(
              option.value ? Number(option.value) : 0,
            )
          }
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-school-year"
          label=""
          placeholder="Ano lectivo"
          value={schoolYearFilter ? String(schoolYearFilter) : ""}
          options={[{ label: "Todos", value: "" }, ...allSchoolYearOptions]}
          onChange={(option) => handleSchoolYearChange(option.value as string)}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-period"
          label=""
          placeholder="Todos los periodos"
          value={periodFilter}
          options={[{ label: "Todos", value: "" }, ...academicPeriodOptions]}
          onChange={(option) =>
            handlePeriodFilterChange(option.value ? Number(option.value) : 0)
          }
          className={filterSelectClassname}
        />
        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por"
          value={ordering}
          options={OrderingOptions}
          onChange={(option) =>
            handleOrdering(option.value as ConductIncidentOrderingT)
          }
          className={filterSelectClassname}
        />
      </div>
      <CustomTable<ConductIncidentT>
        data={conductIncidents}
        columns={columns}
        isLoading={isLoading && conductIncidents.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron incidentes con los filtros aplicados"
            : "No se encontraron incidentes de conducta"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando incidentes..."
        rowActions={(e) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(e)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(e)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
                title="Editar"
              >
                <Pencil className="size-4" />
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
          fetchData({
            page: np,
            pageSize,
            ordering,
            search: search || undefined,
            filters: buildFilters(),
          });
        }}
        onPageSizeChange={(ns) => {
          setPageSize(ns);
          setPage(1);
          fetchData({
            page: 1,
            pageSize: ns,
            ordering,
            search: search || undefined,
            filters: buildFilters(),
          });
        }}
      />
    </div>
  );
};
