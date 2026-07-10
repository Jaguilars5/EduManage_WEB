import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useCallback, useState } from "react";

import {
    filterSelectClassname, tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { CustomSelect } from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";

import { statusBadge } from "./student.utils";
import { useStudentAttendance } from "./useStudentAttendance";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type { TableColumnProps } from "@shared/components/Table/tableProps";

interface RecordRow {
  id: number;
  date: string;
  subject: string;
  status: string;
  statusName: string;
}

const iconMap: Record<string, React.ReactNode> = {
  Presente: <CheckCircle2 className="size-4 text-attendance-present" />,
  Ausente: <XCircle className="size-4 text-attendance-absent" />,
  Tardanza: <Clock className="size-4 text-attendance-late" />,
};

interface StudentAttendancePageProps {
  studentId?: number | null;
  embedded?: boolean;
}

export default function StudentAttendancePage({
  studentId,
  embedded = false,
}: StudentAttendancePageProps = {}) {
  const { records, loading, error } = useStudentAttendance(studentId);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Reset page when filter changes
  const handleStatusChange = useCallback((value: string) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const rows: RecordRow[] = records.map((r) => ({
    id: r.id,
    date: r.attendance_date,
    subject: r.enrollment_name,
    status: r.attendance_status_name,
    statusName: r.attendance_status_name,
  }));

  const filtered = statusFilter
    ? rows.filter((r) => r.status === statusFilter)
    : rows;
  const paginatedRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statusOptions = [
    { label: "Todos", value: "" },
    ...Array.from(new Set(rows.map((r) => r.status))).map((s) => ({
      label: s,
      value: s,
    })),
  ];

  const stats = {
    present: rows.filter((r) => r.status === "Presente").length,
    absent: rows.filter((r) => r.status === "Ausente").length,
    late: rows.filter((r) => r.status === "Tardanza").length,
    justified: rows.filter((r) => r.status === "Justificado").length,
  };

  const cols: TableColumnProps<RecordRow>[] = [
    {
      key: "date",
      label: "Fecha",
      className: tableFirstColumnClassname,
    },
    {
      key: "subject",
      label: "Materia",
      className: tableColumnsClassname,
    },
    {
      key: "statusName",
      label: "Estado",
      className: tableColumnsClassname,
      render: (r) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${statusBadge(
            r.statusName,
          )}`}
        >
          {iconMap[r.statusName] ?? null}
          {r.statusName}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {!embedded && (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-text">Mi Asistencia</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Consulta tu registro de asistencia
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-attendance-present/30 bg-attendance-present-bg p-4 text-center">
          <p className="text-2xl font-extrabold text-attendance-present">
            {stats.present}
          </p>
          <p className="text-xs font-medium text-attendance-present">
            Presentes
          </p>
        </div>
        <div className="rounded-xl border border-attendance-absent/30 bg-attendance-absent-bg p-4 text-center">
          <p className="text-2xl font-extrabold text-attendance-absent">
            {stats.absent}
          </p>
          <p className="text-xs font-medium text-attendance-absent">
            Ausencias
          </p>
        </div>
        <div className="rounded-xl border border-attendance-late/30 bg-attendance-late-bg p-4 text-center">
          <p className="text-2xl font-extrabold text-attendance-late">
            {stats.late}
          </p>
          <p className="text-xs font-medium text-attendance-late">Atrasos</p>
        </div>
        <div className="rounded-xl border border-attendance-justified/30 bg-attendance-justified-bg p-4 text-center">
          <p className="text-2xl font-extrabold text-attendance-justified">
            {stats.justified}
          </p>
          <p className="text-xs font-medium text-attendance-justified">
            Justificados
          </p>
        </div>
      </div>

      <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border bg-surface-secondary px-4 py-3">
          <CustomSelect
            label=""
            name="status"
            placeholder="Filtrar por estado"
            value={statusFilter}
            onChange={(opt: SelectOptionT) =>
              handleStatusChange(String(opt.value ?? ""))
            }
            options={statusOptions}
            className={filterSelectClassname}
          />
        </div>

        <CustomTable<RecordRow>
          data={paginatedRows}
          columns={cols}
          isLoading={loading}
          emptyMessage="No se encontraron registros de asistencia"
          className={tableClassname}
          loadingMessage="Cargando asistencia..."
        />

        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          hasNextPage={page * pageSize < filtered.length}
          onPageChange={setPage}
          onPageSizeChange={() => {}}
        />
      </div>
    </div>
  );
}
