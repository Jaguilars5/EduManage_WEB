import {
  Calendar,
  CheckCircle,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Users,
} from "lucide-react";

import { filterSelectClassname } from "@app/styles/styles";
import { CustomSelect } from "@shared/components/Form";

import { AttendanceRoster } from "./components/AttendanceRoster";
import { AttendanceScheduleBanner } from "./components/AttendanceScheduleBanner";
import { useTakeAttendanceController } from "./hooks/useTakeAttendanceController";

export default function TakeAttendancePage() {
  const {
    roster,
    loadingRoster,
    saving,
    loaded,
    error,
    success,
    teacherSubjectSectionId,
    attendanceDate,
    selectedScheduleId,
    teacherSubjectSectionOptions,
    attendanceStatusOptions,
    absenceTypeOptions,
    dateOptions,
    scheduleOptions,
    scheduleWindow,
    isLoading,
    canLoad,
    canSave,
    dateError,
    allowedDaysLabel,
    setTeacherSubjectSectionId,
    setAttendanceDate,
    setSelectedScheduleId,
    updateRosterEntry,
    loadRoster,
    saveAttendance,
  } = useTakeAttendanceController();

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Tomar Asistencia
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Seleccione la clase, período y fecha para registrar la asistencia
          </p>
        </div>
        {loaded && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-text-secondary">
              <span className="font-semibold text-text">{roster.length}</span>{" "}
              estudiantes
              {roster.filter((e) => e.attendanceStatusId !== null).length >
                0 && (
                <>
                  {" "}
                  —{" "}
                  <span className="font-semibold text-success">
                    {roster.filter((e) => e.attendanceStatusId !== null).length}
                  </span>{" "}
                  marcados
                </>
              )}
            </span>
            <button
              type="button"
              onClick={loadRoster}
              disabled={loadingRoster}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="size-4" />
              Recargar
            </button>
            <button
              type="button"
              onClick={saveAttendance}
              disabled={!canSave || saving}
              className="inline-flex items-center gap-2 rounded-lg bg-success px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition-colors hover:bg-success disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {saving ? "Guardando..." : "Guardar Asistencia"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg bg-danger-bg p-4 text-sm text-danger">
          <Users className="size-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2.5 rounded-lg bg-success-bg p-4 text-sm font-semibold text-success border border-success/30">
          <CheckCircle className="size-4 shrink-0" />
          Asistencia guardada con exito!
        </div>
      )}

      <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
          <CustomSelect
            label=""
            name="teacher_subject_section"
            placeholder="Seleccionar Clase..."
            onChange={(option) =>
              setTeacherSubjectSectionId(
                option.value ? Number(option.value) : null,
              )
            }
            options={teacherSubjectSectionOptions}
            className={filterSelectClassname}
            disabled={isLoading}
            value={
              teacherSubjectSectionId ? String(teacherSubjectSectionId) : ""
            }
          />
          {/* <CustomSelect
            label=""
            name="academic_period"
            placeholder="Seleccionar Período..."
            onChange={(option) =>
              setAcademicPeriodId(option.value ? Number(option.value) : null)
            }
            options={academicPeriodOptions}
            className={filterSelectClassname}
            disabled={isLoading}
            value={academicPeriodId ? String(academicPeriodId) : ""}
          /> */}
          <CustomSelect
            label=""
            name="attendance_date"
            placeholder={
              dateOptions.length > 0
                ? "Seleccionar Fecha..."
                : "Sin fechas disponibles"
            }
            onChange={(option) => setAttendanceDate(String(option.value))}
            options={dateOptions}
            className={filterSelectClassname}
            disabled={isLoading || dateOptions.length === 0}
            value={attendanceDate}
          />
          {scheduleOptions.length > 1 && (
            <CustomSelect
              label=""
              name="class_schedule"
              placeholder="Seleccionar Bloque..."
              onChange={(option) =>
                setSelectedScheduleId(
                  option.value ? Number(option.value) : null,
                )
              }
              options={scheduleOptions}
              className={filterSelectClassname}
              disabled={isLoading}
              value={selectedScheduleId ? String(selectedScheduleId) : ""}
            />
          )}
          <button
            type="button"
            onClick={loadRoster}
            disabled={!canLoad || loadingRoster}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingRoster ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            {loadingRoster ? "Cargando..." : "Cargar"}
          </button>
        </div>

        {dateError && (
          <div className="flex items-center gap-2.5 border-b border-warning/30 bg-warning-bg px-4 py-2.5 text-sm text-warning">
            <Calendar className="size-4 shrink-0" />
            {dateError}
          </div>
        )}
        {!dateError && allowedDaysLabel && (
          <div className="border-b border-border bg-muted/50 px-4 py-2 text-xs text-text-secondary">
            Dias con clase para esta seccion:{" "}
            <span className="font-semibold text-text">{allowedDaysLabel}</span>
          </div>
        )}

        {loaded ? (
          <div className="space-y-0">
            {scheduleWindow && (
              <div className="border-b border-border px-4 py-3">
                <AttendanceScheduleBanner
                  scheduleWindow={scheduleWindow}
                  roster={roster}
                />
              </div>
            )}
            <AttendanceRoster
              roster={roster}
              scheduleWindow={scheduleWindow}
              attendanceStatusOptions={attendanceStatusOptions}
              absenceTypeOptions={absenceTypeOptions}
              updateRosterEntry={updateRosterEntry}
            />
          </div>
        ) : (
          <div className="py-16 text-center text-sm text-text-muted">
            Seleccione la clase, período y fecha, luego haga clic en "Cargar"
          </div>
        )}
      </div>
    </div>
  );
}
