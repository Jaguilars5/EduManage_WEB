import { Calendar, RefreshCw, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { filterSelectClassname } from "@app/styles/styles";
import { classScheduleService } from "@features/academic/class-schedule";
import {
  buildValidDateOptions,
  getTodayLocal,
} from "@features/attendance/take-attendance/take-attendance.utils";
import { CustomSelect } from "@shared/components/Form/CustomSelect";

import { attendanceService } from "./attendance.service";
import { useAcademicPeriodOptions } from "./hooks/useAcademicPeriodOptions";
import { useTeacherSubjectSectionOptions } from "./hooks/useTeacherSubjectSectionOptions";

import type { ClassScheduleT } from "@features/academic/class-schedule";
import type { SelectOptionT } from "@shared/components/Form/CustomSelect";
import type { AttendanceSummaryParamsT, AttendanceT } from "./attendance.types";

interface AttendanceStatsT {
  total: number;
  present: number;
  absent: number;
  late: number;
  justified: number;
  presentRate: number;
}
interface AttendanceSummaryStateT {
  stats: AttendanceStatsT | null;
  recentAttendances: AttendanceT[];
  loading: boolean;
  error: string | null;
}

const todayStr = new Date().toISOString().slice(0, 10);

type ScheduleKey = `${number}|${string}|${string}`;

const toScheduleKey = (s: {
  day_of_week: number;
  start_time: string;
  end_time: string;
}): ScheduleKey => `${s.day_of_week}|${s.start_time}|${s.end_time}`;

const parseScheduleKey = (key: ScheduleKey) => {
  const [day, start, end] = key.split("|");
  return { day: Number(day), start, end };
};

export default function AttendanceSummaryPage() {
  const [state, setState] = useState<AttendanceSummaryStateT>({
    stats: null,
    recentAttendances: [],
    loading: true,
    error: null,
  });
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(getTodayLocal());
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleKey | "">(
    "",
  );
  const [allSchedules, setAllSchedules] = useState<ClassScheduleT[]>([]);
  const [allSchedulesLoading, setAllSchedulesLoading] = useState(true);

  const { academicPeriodOptions, loading: periodsLoading } =
    useAcademicPeriodOptions();
  const { teacherSubjectSectionOptions, loading: subjectsLoading } =
    useTeacherSubjectSectionOptions();

  const periodInitialized = useRef(false);

  useEffect(() => {
    if (
      periodInitialized.current ||
      periodsLoading ||
      academicPeriodOptions.length === 0
    )
      return;
    const current = academicPeriodOptions.find(
      (opt) => opt.startDate <= todayStr && opt.endDate >= todayStr,
    );
    if (current) {
      setSelectedPeriod(current.value);
      periodInitialized.current = true;
    }
  }, [academicPeriodOptions, periodsLoading]);

  useEffect(() => {
    let cancelled = false;
    setAllSchedulesLoading(true);
    classScheduleService
      .list({ pageSize: 500 })
      .then(({ items }) => {
        if (cancelled) return;
        setAllSchedules(items);
        setAllSchedulesLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setAllSchedules([]);
          setAllSchedulesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const scheduleOptions = useMemo((): SelectOptionT[] => {
    const seen = new Set<ScheduleKey>();
    return allSchedules
      .filter((s) => {
        const key = toScheduleKey(s);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort(
        (a, b) =>
          a.day_of_week - b.day_of_week ||
          a.start_time.localeCompare(b.start_time),
      )
      .map((s) => ({
        value: toScheduleKey(s),
        label: `${s.day_of_week_name} ${s.start_time.slice(0, 5)} - ${s.end_time.slice(0, 5)}`,
      }));
  }, [allSchedules]);

  const availableSubjectIds = useMemo(() => {
    if (!selectedSchedule) return null;
    const { day, start, end } = parseScheduleKey(selectedSchedule);
    return new Set(
      allSchedules
        .filter(
          (s) =>
            s.day_of_week === day &&
            s.start_time === start &&
            s.end_time === end,
        )
        .map((s) => s.teacher_subject_section),
    );
  }, [allSchedules, selectedSchedule]);

  const filteredSubjectOptions = useMemo(() => {
    if (!availableSubjectIds) return teacherSubjectSectionOptions;
    return teacherSubjectSectionOptions.filter((opt) =>
      availableSubjectIds.has(Number(opt.value)),
    );
  }, [teacherSubjectSectionOptions, availableSubjectIds]);

  useEffect(() => {
    if (
      selectedSubject &&
      filteredSubjectOptions.length > 0 &&
      !filteredSubjectOptions.some((o) => o.value === selectedSubject)
    ) {
      setSelectedSubject("");
      setAttendanceDate(getTodayLocal());
    }
  }, [filteredSubjectOptions, selectedSubject]);

  const allowedDays = useMemo(() => {
    if (!selectedSubject) return [];
    const tssId = Number(selectedSubject);
    return [
      ...new Set(
        allSchedules
          .filter((s) => s.teacher_subject_section === tssId)
          .map((s) => s.day_of_week),
      ),
    ].sort((a, b) => a - b);
  }, [allSchedules, selectedSubject]);

  const selectedPeriodData = useMemo(
    () => academicPeriodOptions.find((opt) => opt.value === selectedPeriod),
    [academicPeriodOptions, selectedPeriod],
  );

  const dateOptions = useMemo(
    () =>
      buildValidDateOptions(
        selectedPeriodData?.startDate ?? "",
        selectedPeriodData?.endDate ?? "",
        allowedDays,
      ),
    [selectedPeriodData, allowedDays],
  );

  useEffect(() => {
    if (dateOptions.length === 0) return;
    if (dateOptions.some((opt) => opt.value === attendanceDate)) return;
    setAttendanceDate(dateOptions[0].value);
  }, [dateOptions, attendanceDate]);

  const dateDisabled =
    !selectedSubject || !selectedPeriod || dateOptions.length === 0;

  const buildFilterParams = useCallback((): AttendanceSummaryParamsT => {
    const params: AttendanceSummaryParamsT = {};
    if (selectedPeriod) params.academic_period = Number(selectedPeriod);
    if (selectedSubject)
      params.teacher_subject_section = Number(selectedSubject);
    if (attendanceDate) params.attendance_date = attendanceDate;
    return params;
  }, [selectedPeriod, selectedSubject, attendanceDate]);

  const loadSummary = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const filters = buildFilterParams();
      const listFilters: Record<string, string | number> = {};
      if (filters.academic_period)
        listFilters.academic_period = filters.academic_period;
      if (filters.teacher_subject_section)
        listFilters.teacher_subject_section = filters.teacher_subject_section;
      if (filters.attendance_date)
        listFilters.attendance_date = filters.attendance_date;
      const [summaryData, { items: attendances }] = await Promise.all([
        attendanceService.getSummary(filters),
        attendanceService.list({
          page: 1,
          pageSize: 10,
          ordering: "-attendance_date",
          filters:
            Object.keys(listFilters).length > 0 ? listFilters : undefined,
        }),
      ]);
      const { total, present, absent, late, justified } = summaryData;
      setState({
        stats: {
          total,
          present,
          absent,
          late,
          justified,
          presentRate: total > 0 ? Math.round((present / total) * 100) : 0,
        },
        recentAttendances: attendances,
        loading: false,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Error al cargar resumen",
      }));
    }
  }, [buildFilterParams]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const { stats, recentAttendances, loading, error } = state;

  if (loading) {
    return (
      <div className="flex animate-pulse flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-danger/30 bg-danger-bg p-6 text-center">
        <p className="text-sm text-danger">{error}</p>
        <button
          type="button"
          onClick={loadSummary}
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger"
        >
          <RefreshCw className="size-4" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Resumen de Asistencia
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Estadísticas generales de asistencia
          </p>
        </div>
        <button
          type="button"
          onClick={loadSummary}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted"
        >
          <RefreshCw className="size-4" />
          Actualizar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm">
        <CustomSelect
          label=""
          name="class_schedule"
          placeholder={
            allSchedulesLoading
              ? "Cargando horarios..."
              : "Seleccionar Horario..."
          }
          onChange={(opt) => setSelectedSchedule(opt.value as ScheduleKey | "")}
          options={scheduleOptions}
          className={filterSelectClassname}
          disabled={allSchedulesLoading}
          value={selectedSchedule}
        />
        <CustomSelect
          label=""
          name="teacher_subject_section"
          placeholder="Todas las materias"
          onChange={(opt) => setSelectedSubject(String(opt.value))}
          options={filteredSubjectOptions}
          className={filterSelectClassname}
          disabled={subjectsLoading || allSchedulesLoading}
          value={selectedSubject}
        />
        <CustomSelect
          label=""
          name="attendance_date"
          placeholder={
            dateDisabled
              ? "Seleccione materia y período..."
              : "Seleccionar Fecha..."
          }
          onChange={(opt) => setAttendanceDate(String(opt.value))}
          options={dateOptions}
          className={filterSelectClassname}
          disabled={dateDisabled}
          value={attendanceDate}
        />
        <CustomSelect
          label=""
          name="academic_period"
          placeholder="Todos los períodos"
          onChange={(opt) => setSelectedPeriod(String(opt.value))}
          options={academicPeriodOptions}
          className={filterSelectClassname}
          disabled={periodsLoading}
          value={selectedPeriod}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={<Users className="size-5" />}
          label="Total Registros"
          value={stats?.total ?? 0}
          color="text-text-secondary"
          bg="bg-muted"
        />
        <StatCard
          icon={<Calendar className="size-5" />}
          label="Presentes"
          value={stats?.present ?? 0}
          color="text-success"
          bg="bg-success-bg"
        />
        <StatCard
          icon={<Calendar className="size-5" />}
          label="Ausentes"
          value={stats?.absent ?? 0}
          color="text-danger"
          bg="bg-danger-bg"
        />
        <StatCard
          icon={<Calendar className="size-5" />}
          label="Tardanzas"
          value={stats?.late ?? 0}
          color="text-warning"
          bg="bg-warning-bg"
        />
        <StatCard
          icon={<Calendar className="size-5" />}
          label="Justificados"
          value={stats?.justified ?? 0}
          color="text-info"
          bg="bg-info-bg"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Tasa de Asistencia
          </h3>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-text">
              {stats?.presentRate ?? 0}%
            </span>
            <span className="text-sm text-text-secondary">
              de registros son Presentes
            </span>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${stats?.presentRate ?? 0}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Distribución por Estado
          </h3>
          <div className="mt-4 space-y-3">
            <DistributionBar
              label="Presente"
              count={stats?.present ?? 0}
              total={stats?.total ?? 1}
              color="bg-success"
            />
            <DistributionBar
              label="Ausente"
              count={stats?.absent ?? 0}
              total={stats?.total ?? 1}
              color="bg-danger"
            />
            <DistributionBar
              label="Tardanza"
              count={stats?.late ?? 0}
              total={stats?.total ?? 1}
              color="bg-warning"
            />
            <DistributionBar
              label="Justificado"
              count={stats?.justified ?? 0}
              total={stats?.total ?? 1}
              color="bg-info"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Últimos Registros
          </h3>
        </div>
        <div className="divide-y divide-border-soft">
          {recentAttendances.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-text-secondary">
              No hay registros de asistencia
            </p>
          ) : (
            recentAttendances.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between px-5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">
                    {a.enrollment_name}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {a.attendance_date} — {a.teacher_subject_section_name}
                  </p>
                </div>
                <StatusBadge status={a.attendance_status_name} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-xl border border-border p-4 shadow-sm ${bg}`}
    >
      <div
        className={`flex size-10 items-center justify-center rounded-lg bg-surface shadow-sm ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </p>
        <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
      </div>
    </div>
  );
}

function DistributionBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-text-secondary">{label}</span>
        <span className="text-text-secondary">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    Presente: "bg-success-bg text-success",
    Ausente: "bg-danger-bg text-danger",
    Tardanza: "bg-warning-bg text-warning",
    Justificado: "bg-info-bg text-info",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${colorMap[status] || "bg-muted text-text-secondary"}`}
    >
      {status}
    </span>
  );
}
