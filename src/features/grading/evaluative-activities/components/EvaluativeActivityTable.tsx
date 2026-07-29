import { ClipboardCheck, Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { GRADING_ROUTES } from "@features/grading/grading.routes";
import { Badge } from "@shared/components/Badge";
import { CustomSelect, SearchInput } from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import { useEvaluativeActivityOptions } from "../hooks/useEvaluativeActivityOptions";
import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";

import type { TableColumnProps } from "@shared/components/Table";
import type {
  EvaluativeActivityListParamsT,
  EvaluativeActivityOrderingT,
  EvaluativeActivityT,
} from "../evaluative-activities.types";

const OrderingOptions: { label: string; value: EvaluativeActivityOrderingT }[] =
  [
    { label: "Título (A-Z)", value: "title" },
    { label: "Título (Z-A)", value: "-title" },
    { label: "Fecha (asc)", value: "due_date" },
    { label: "Fecha (desc)", value: "-due_date" },
  ];

interface EvaluativeActivityTableProps {
  evaluativeActivities: EvaluativeActivityT[];
  isLoading: boolean;
  loadEvaluativeActivities: (params?: EvaluativeActivityListParamsT) => void;
  onEdit: (s: EvaluativeActivityT) => void;
  onView: (s: EvaluativeActivityT) => void;
  onDelete: (s: EvaluativeActivityT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
  defaultSchoolYearId?: number;
}

export const EvaluativeActivityTable: React.FC<
  EvaluativeActivityTableProps
> = ({
  evaluativeActivities,
  isLoading,
  loadEvaluativeActivities,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
  defaultSchoolYearId,
}) => {
  const navigate = useNavigate();
  const { teacherSubjectSectionOptions } =
    useEvaluativeActivityOptions();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] =
    useState<EvaluativeActivityOrderingT>("due_date");
  const [hasSearched, setHasSearched] = useState(false);
  const [tssFilter, setTssFilter] = useState<number | 0>(0);
  const [periodFilter, setPeriodFilter] = useState<number | 0>(0);
  const [schoolYearFilter, setSchoolYearFilter] = useState<number | undefined>(defaultSchoolYearId);
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | undefined>(undefined);
  const { allSchoolYearOptions } = useSchoolYearOptions(false);
  const { academicPeriodOptions, activeAcademicPeriodId } = useAcademicPeriodOptions(false, schoolYearFilter);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const periodPreset = useRef(false);

  const buildFilters = useCallback(
    (overrides?: {
      teacher_subject_section?: number;
      academic_period?: number;
      is_active?: boolean;
    }) => {
      const nextTss =
        overrides?.teacher_subject_section !== undefined
          ? overrides.teacher_subject_section
          : tssFilter;
      const nextPeriod =
        overrides?.academic_period !== undefined
          ? overrides.academic_period
          : periodFilter;
      const nextActive =
        overrides?.is_active !== undefined ? overrides.is_active : isActiveFilter;
      const f: {
        teacher_subject_section?: number;
        academic_period?: number;
        is_active?: boolean;
      } = {};
      if (nextTss) f.teacher_subject_section = nextTss;
      if (nextPeriod) f.academic_period = nextPeriod;
      if (nextActive !== undefined) f.is_active = nextActive;
      return f;
    },
    [tssFilter, periodFilter, isActiveFilter],
  );

  const fetchData = useCallback(
    (params?: EvaluativeActivityListParamsT) => {
      loadEvaluativeActivities(params);
    },
    [loadEvaluativeActivities],
  );

  useEffect(() => {
    fetchData({
      page: 1,
      pageSize,
      ordering,
      search: search || undefined,
      filters: buildFilters(),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (periodPreset.current) return;
    if (!activeAcademicPeriodId) return;
    periodPreset.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPeriodFilter(activeAcademicPeriodId);
    fetchData({
      page: 1,
      pageSize,
      filters: buildFilters({ academic_period: activeAcademicPeriodId }),
    });
  }, [activeAcademicPeriodId, fetchData, pageSize, buildFilters]);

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
    (value: EvaluativeActivityOrderingT) => {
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

  const handleTssFilterChange = useCallback(
    (value: number) => {
      setTssFilter(value);
      setPage(1);
      fetchData({
        page: 1,
        pageSize,
        ordering,
        search: search || undefined,
        filters: buildFilters({ teacher_subject_section: value || undefined }),
      });
    },
    [fetchData, pageSize, ordering, search, buildFilters],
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
        filters: buildFilters({ academic_period: value || undefined }),
      });
    },
    [fetchData, pageSize, ordering, search, buildFilters],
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

  const handleSchoolYearChange = useCallback(
    (value: string) => {
      const parsed = value ? Number(value) : undefined;
      setSchoolYearFilter(parsed);
      setPeriodFilter(0);
      setPage(1);
      fetchData({ page: 1, pageSize, ordering, filters: { ...buildFilters(), academic_period: 0 } });
    },
    [fetchData, pageSize, ordering, buildFilters],
  );

  const goToGradebook = useCallback(
    (s: EvaluativeActivityT) => {
      navigate(
        `${GRADING_ROUTES.GRADEBOOK}?tss=${s.teacher_subject_section}&activity=${s.id}`,
      );
    },
    [navigate],
  );

  const hasNextPage = evaluativeActivities.length >= pageSize;

  const columns: TableColumnProps<EvaluativeActivityT>[] = [
    { key: "title", label: "Título", className: tableFirstColumnClassname },
    {
      key: "teacher_subject_section_name",
      label: "Docente-Materia",
      className: tableColumnsClassname,
    },
    { key: "max_score", label: "Punt. Máx.", className: tableColumnsClassname },
    { key: "due_date", label: "Vencimiento", className: tableColumnsClassname },
    {
      key: "is_active",
      label: "Estado",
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
          placeholder="Filtrar actividades..."
        />
        <CustomSelect
          name="filter-tss"
          label=""
          placeholder="Todas las clases"
          value={tssFilter || ""}
          options={[
            { label: "Todos", value: "" },
            ...teacherSubjectSectionOptions,
          ]}
          onChange={(option) =>
            handleTssFilterChange(option.value ? Number(option.value) : 0)
          }
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-school-year"
          label=""
          placeholder="Año lectivo"
          value={schoolYearFilter ? String(schoolYearFilter) : ""}
          options={[{ label: "Todos", value: "" }, ...allSchoolYearOptions]}
          onChange={(option) => handleSchoolYearChange(option.value as string)}
          className={filterSelectClassname}
        />
        <CustomSelect
          name="filter-period"
          label=""
          placeholder="Todos los períodos"
          value={periodFilter || ""}
          options={[{ label: "Todos", value: "" }, ...academicPeriodOptions]}
          onChange={(option) =>
            handlePeriodFilterChange(option.value ? Number(option.value) : 0)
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
          placeholder="Ordenar"
          value={ordering}
          options={OrderingOptions}
          onChange={(option) =>
            handleOrdering(option.value as EvaluativeActivityOrderingT)
          }
          className={filterSelectClassname}
        />
      </div>
      <CustomTable<EvaluativeActivityT>
        data={evaluativeActivities}
        columns={columns}
        isLoading={isLoading && evaluativeActivities.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron actividades con los filtros"
            : "No se encontraron actividades evaluativas"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando..."
        rowActions={(s) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => goToGradebook(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-success hover:bg-success-bg"
              title="Calificar"
            >
              <ClipboardCheck className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onView(s)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
              title="Ver"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(s)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted hover:bg-muted"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(s)}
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
        totalItems={evaluativeActivities.length}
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
