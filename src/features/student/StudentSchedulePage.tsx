import { Loader2 } from "lucide-react";
import { useEffect, useReducer } from "react";

import { studentApiService } from "./student.service";

import type { ScheduleEntryT } from "./student.types";

interface State {
  entries: ScheduleEntryT[];
  loading: boolean;
  error: string | null;
}

type Action =
  | { type: "loading" }
  | { type: "success"; entries: ScheduleEntryT[] }
  | { type: "error"; error: string };

function reducer(_state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { entries: [], loading: true, error: null };
    case "success":
      return { entries: action.entries, loading: false, error: null };
    case "error":
      return { entries: [], loading: false, error: action.error };
  }
}

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

const formatTime = (time: string): string => {
  const [h, m] = time.split(":");
  return `${Number(h)}:${(m ?? "00").padStart(2, "0")}`;
};

const getTimeSlots = (entries: ScheduleEntryT[]): string[] => {
  const seen = new Set<string>();
  for (const e of entries) seen.add(e.startTime);
  return Array.from(seen).sort();
};

const getEntriesForSlot = (
  entries: ScheduleEntryT[],
  day: number,
  startTime: string,
): ScheduleEntryT[] =>
  entries.filter((e) => e.dayOfWeek === day && e.startTime === startTime);

interface StudentSchedulePageProps {
  studentId?: number | null;
  embedded?: boolean;
}

export default function StudentSchedulePage({
  studentId,
  embedded = false,
}: StudentSchedulePageProps = {}) {
  const [state, dispatch] = useReducer(reducer, {
    entries: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      dispatch({ type: "loading" });
      try {
        let entries: ScheduleEntryT[];
        if (studentId != null) {
          const enrollment =
            await studentApiService.getActiveEnrollment(studentId);
          entries = await studentApiService.getScheduleBySection(
            enrollment.section,
          );
        } else {
          entries = await studentApiService.getSchedule();
        }
        if (!cancelled) dispatch({ type: "success", entries });
      } catch (err) {
        if (!cancelled)
          dispatch({
            type: "error",
            error: err instanceof Error ? err.message : "Error al cargar",
          });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  const timeSlots = getTimeSlots(state.entries);

  return (
    <div className="space-y-4">
      {!embedded && (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-text">Mi Horario</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Horario de clases semanal
            </p>
          </div>
          <span className="text-sm text-text-muted">
            {state.entries.length} clase(s) programada(s)
          </span>
        </div>
      )}

      {state.loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      )}

      {!state.loading && state.error && (
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {state.error}
        </div>
      )}

      {!state.loading && !state.error && (
        <>
          {timeSlots.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface py-16 text-center text-sm text-text-muted shadow-sm">
              No hay clases programadas
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-sm">
              <table className="min-w-full divide-y divide-border">
                <thead>
                  <tr className="bg-surface-secondary">
                    {["Hora", ...DAYS].map((d) => (
                      <th
                        key={d}
                        className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-text-secondary"
                      >
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {timeSlots.map((slot) => (
                    <tr key={slot} className="hover:bg-surface-secondary">
                      <td className="whitespace-nowrap px-3 py-2 align-top text-xs font-medium text-text-muted">
                        {formatTime(slot)}
                      </td>
                      {DAYS.map((_, i) => {
                        const entries = getEntriesForSlot(
                          state.entries,
                          i + 1,
                          slot,
                        );
                        return (
                          <td key={i} className="space-y-1 px-3 py-2 align-top">
                            {entries.map((e) => (
                              <div
                                key={e.id}
                                className="rounded-lg border border-primary/20 bg-primary/10 p-2 text-xs"
                              >
                                <p className="font-semibold text-primary">
                                  {e.subjectOfferingName}
                                </p>
                                <p className="mt-0.5 text-text-muted">
                                  {formatTime(e.startTime)} –{" "}
                                  {formatTime(e.endTime)}
                                </p>
                              </div>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
