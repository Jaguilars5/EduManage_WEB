import { Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { CustomSelect, SearchInput } from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import { useTeacherAssignmentFilters } from "../hooks/useTeacherAssignmentFilters";

import type {
  GradeFilterValue,
  SchoolYearFilterValue,
  SectionFilterValue,
  StatusFilterValue,
  SubjectFilterValue,
  TeacherFilterValue,
} from "../hooks/useTeacherAssignmentFilters";
import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table";
import type {
  TeacherSubjectSectionFiltersT,
  TeacherSubjectSectionListParamsT,
  TeacherSubjectSectionOrderingT,
  TeacherSubjectSectionT,
} from "../teacher-subject-section.types";

const ORDERING_OPTIONS: {
  label: string;
  value: TeacherSubjectSectionOrderingT;
}[] = [
  { label: "Mas recientes", value: "-id" },
  { label: "Mas antiguos", value: "id" },
  { label: "Activos primero", value: "-is_active" },
  { label: "Inactivos primero", value: "is_active" },
];

type TeacherSubjectSectionTableProps = {
  teacherSubjectSections: TeacherSubjectSectionT[];
  totalCount: number;
  isLoading: boolean;
  loadTeacherSubjectSections: (
    params?: TeacherSubjectSectionListParamsT,
  ) => void;
  onEdit: (assignment: TeacherSubjectSectionT) => void;
  onView: (assignment: TeacherSubjectSectionT) => void;
  onDelete: (assignment: TeacherSubjectSectionT) => void;
  canEdit?: boolean;
  canDelete?: boolean;
};

export const TeacherSubjectSectionTable = ({
  teacherSubjectSections,
  totalCount,
  isLoading,
  loadTeacherSubjectSections,
  onEdit,
  onView,
  onDelete,
  canEdit = true,
  canDelete = true,
}: TeacherSubjectSectionTableProps) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] =
    useState<TeacherSubjectSectionOrderingT>("-id");
  const [hasSearched, setHasSearched] = useState(false);

  const [gradeFilter, setGradeFilter] = useState<GradeFilterValue>(0);
  const [sectionFilter, setSectionFilter] = useState<SectionFilterValue>(0);
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilterValue>(0);
  const [teacherFilter, setTeacherFilter] = useState<TeacherFilterValue>(0);
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("");

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { gradeOptions, sectionOptions, subjectOptions, teacherOptions } =
    useTeacherAssignmentFilters();

  const buildFilters = useCallback(
    (
      overrides?: Partial<
        Record<
          string,
          | GradeFilterValue
          | SchoolYearFilterValue
          | SectionFilterValue
          | SubjectFilterValue
          | TeacherFilterValue
          | StatusFilterValue
        >
      >,
    ): TeacherSubjectSectionFiltersT | undefined => {
      const f = {
        academic_grade: overrides?.academic_grade ?? gradeFilter,
        section: overrides?.section ?? sectionFilter,
        subject: overrides?.subject ?? subjectFilter,
        user: overrides?.user ?? teacherFilter,
        is_active: overrides?.is_active ?? statusFilter,
      };
      const cleaned: Record<string, number | boolean> = {};
      for (const [key, value] of Object.entries(f)) {
        if (value === 0 || value === "") continue;
        if (key === "is_active" && typeof value === "string") {
          cleaned[key] = value === "active";
          continue;
        }
        cleaned[key] = Number(value);
      }
      return Object.keys(cleaned).length > 0 ? cleaned : undefined;
    },
    [gradeFilter, sectionFilter, subjectFilter, teacherFilter, statusFilter],
  );

  const fetchData = useCallback(
    (overrides?: {
      page?: number;
      pageSize?: number;
      search?: string;
      ordering?: TeacherSubjectSectionOrderingT;
      filters?: TeacherSubjectSectionFiltersT;
    }) => {
      loadTeacherSubjectSections({
        page: overrides?.page ?? page,
        pageSize: overrides?.pageSize ?? pageSize,
        search:
          overrides?.search !== undefined
            ? overrides.search
            : search || undefined,
        ordering: overrides?.ordering ?? ordering,
        filters: overrides?.filters ?? buildFilters(),
      });
    },
    [
      loadTeacherSubjectSections,
      page,
      pageSize,
      search,
      ordering,
      buildFilters,
    ],
  );

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
    (option: SelectOptionT) => {
      const newOrdering = String(
        option.value,
      ) as TeacherSubjectSectionOrderingT;
      setOrdering(newOrdering);
      setPage(1);
      fetchData({ page: 1, ordering: newOrdering });
    },
    [fetchData],
  );

  const makeFilterHandler = (key: string) => (option: SelectOptionT) => {
    const val = Number(option.value);
    const rawVal = String(option.value);
    if (key === "academic_grade") setGradeFilter(val);
    else if (key === "section") setSectionFilter(val);
    else if (key === "subject") setSubjectFilter(val);
    else if (key === "user") setTeacherFilter(val);
    else if (key === "is_active") setStatusFilter(rawVal as StatusFilterValue);
    setPage(1);
  };

  useEffect(() => {
    fetchData({ page: 1 });
  }, [gradeFilter, sectionFilter, subjectFilter, teacherFilter, statusFilter]);

  const hasNextPage = totalCount > page * pageSize;

  const columns: TableColumnProps<TeacherSubjectSectionT>[] = [
    {
      key: "user_name",
      label: "Docente",
      className: tableFirstColumnClassname,
      render: (row) => (
        <span className="font-semibold text-text">{row.user_name}</span>
      ),
    },
    {
      key: "subject_offering_subject_name",
      label: "Materia",
      className: tableColumnsClassname,
      render: (row) => <span>{row.subject_offering_subject_name ?? "—"}</span>,
    },
    {
      key: "subject_offering_section_name",
      label: "Paralelo",
      className: tableColumnsClassname,
      render: (row) => <span>{row.subject_offering_section_name ?? "—"}</span>,
    },
    {
      key: "is_active",
      label: "Estado",
      className: tableColumnsClassname,
      render: (row) =>
        row.is_active ? (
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
          placeholder="Filtrar por nombre, materia, sección..."
        />

        <CustomSelect
          name="filter-grade"
          label=""
          placeholder="Grado"
          value={gradeFilter || ""}
          options={[
            { label: "Todos", value: "" },
            ...gradeOptions,
          ]}
          onChange={makeFilterHandler("academic_grade")}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="filter-section"
          label=""
          placeholder="Paralelo"
          value={sectionFilter || ""}
          options={[
            { label: "Todos", value: "" },
            ...sectionOptions,
          ]}
          onChange={makeFilterHandler("section")}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="filter-subject"
          label=""
          placeholder="Materia"
          value={subjectFilter || ""}
          options={[
            { label: "Todos", value: "" },
            ...subjectOptions,
          ]}
          onChange={makeFilterHandler("subject")}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="filter-teacher"
          label=""
          placeholder="Docente"
          value={teacherFilter || ""}
          options={[
            { label: "Todos", value: "" },
            ...teacherOptions,
          ]}
          onChange={makeFilterHandler("user")}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="filter-status"
          label=""
          placeholder="Estado"
          value={statusFilter}
          options={[
            { label: "Todos", value: "" },
            { label: "Activo", value: "active" },
            { label: "Inactivo", value: "inactive" },
          ]}
          onChange={makeFilterHandler("is_active")}
          className={filterSelectClassname}
        />

        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por"
          value={ordering}
          options={ORDERING_OPTIONS}
          onChange={handleOrderingChange}
          className={filterSelectClassname}
        />
      </div>

      <CustomTable<TeacherSubjectSectionT>
        data={teacherSubjectSections}
        columns={columns}
        isLoading={isLoading && teacherSubjectSections.length === 0}
        emptyMessage={
          hasSearched ||
          gradeFilter !== 0 ||
          sectionFilter !== 0 ||
          subjectFilter !== 0 ||
          teacherFilter !== 0 ||
          statusFilter !== ""
            ? "No se encontraron asignaciones con los filtros aplicados"
            : "No se encontraron asignaciones docente-materia"
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage="Cargando asignaciones..."
        rowActions={(row) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(row)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(row)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(row)}
                className="inline-flex items-center justify-center rounded-md p-2 text-danger/50 transition-colors hover:bg-danger-bg hover:text-danger"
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
      />
    </div>
  );
};
