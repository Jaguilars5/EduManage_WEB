import { useEffect, useReducer } from "react";

import { academicPeriodService } from "@features/academic/academic-period";
import { incidentTypeService } from "@features/behavior/incident-type/incident-type.service";
import { severityService } from "@features/behavior/severity/severity.service";
import { enrollmentService } from "@features/students/enrollments/enrollments.service";

interface Option {
  label: string;
  value: string;
}
interface State {
  options: Option[];
  allOptions: Option[];
  loading: boolean;
  activeId: number | null;
}
type Action =
  | { type: "loading" }
  | { type: "success"; options: Option[]; allOptions: Option[]; activeId: number | null }
  | { type: "error" };

function reducer(_state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { options: [], allOptions: [], loading: true, activeId: null };
    case "success":
      return { options: action.options, allOptions: action.allOptions, loading: false, activeId: action.activeId };
    case "error":
      return { options: [], allOptions: [], loading: false, activeId: null };
  }
}

function useOptions(loader: () => Promise<{ options: Option[]; allOptions: Option[]; activeId: number | null }>, deps: unknown[] = []) {
  const [state, dispatch] = useReducer(reducer, { options: [], allOptions: [], loading: true, activeId: null });
  useEffect(() => {
    let cancelled = false;
    dispatch({ type: "loading" });
    loader()
      .then((result) => {
        if (!cancelled) dispatch({ type: "success", options: result.options, allOptions: result.allOptions, activeId: result.activeId });
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

export const useEnrollmentOptions = (activeOnly = true) => {
  const { options, allOptions, loading, activeId } = useOptions(() =>
    enrollmentService.list({ page: 1, pageSize: 100 }).then(({ items }) => {
      const rawItems = items;
      const filtered = activeOnly
        ? rawItems.filter((i) => i.enrollment_status === "ACT")
        : rawItems;
      const buildOpts = (source: typeof rawItems) =>
        source.map((i) => ({
          label: i.student_name ?? `Estudiante #${i.id}`,
          value: String(i.id),
        }));
      return {
        options: buildOpts(filtered),
        allOptions: buildOpts(rawItems),
        activeId: rawItems.find((i) => i.enrollment_status === "ACT")?.id ?? null,
      };
    }),
    [activeOnly],
  );
  return { enrollmentOptions: options, allEnrollmentOptions: allOptions, loading, activeId };
};

export const useIncidentTypeOptions = (activeOnly = true) => {
  const { options, allOptions, loading, activeId } = useOptions(() =>
    incidentTypeService
      .list({ page: 1, pageSize: 100 })
      .then(({ items }) => {
        const rawItems = items;
        const filtered = activeOnly ? rawItems.filter((i) => i.is_active) : rawItems;
        const buildOpts = (source: typeof rawItems) =>
          source.map((i) => ({ label: i.name, value: String(i.id) }));
        return {
          options: buildOpts(filtered),
          allOptions: buildOpts(rawItems),
          activeId: rawItems.find((i) => i.is_active)?.id ?? null,
        };
      }),
    [activeOnly],
  );
  return { incidentTypeOptions: options, allIncidentTypeOptions: allOptions, loading, activeId };
};

export const useSeverityOptions = (activeOnly = true) => {
  const { options, allOptions, loading, activeId } = useOptions(() =>
    severityService
      .list({ page: 1, pageSize: 100 })
      .then(({ items }) => {
        const rawItems = items;
        const filtered = activeOnly ? rawItems.filter((i) => i.is_active) : rawItems;
        const buildOpts = (source: typeof rawItems) =>
          source.map((i) => ({ label: i.name, value: String(i.id) }));
        return {
          options: buildOpts(filtered),
          allOptions: buildOpts(rawItems),
          activeId: rawItems.find((i) => i.is_active)?.id ?? null,
        };
      }),
    [activeOnly],
  );
  return { severityOptions: options, allSeverityOptions: allOptions, loading, activeId };
};

export const useAcademicPeriodOptions = (activeOnly = true) => {
  const { options, allOptions, loading, activeId } = useOptions(() =>
    academicPeriodService
      .list({ page: 1, pageSize: 100 })
      .then((result) => {
        const rawItems = result.items;
        const filtered = activeOnly ? rawItems.filter((i) => i.is_active) : rawItems;
        const buildOpts = (source: typeof rawItems) =>
          source.map((i) => ({ label: i.name, value: String(i.id) }));
        return {
          options: buildOpts(filtered),
          allOptions: buildOpts(rawItems),
          activeId: rawItems.find((i) => i.is_active)?.id ?? null,
        };
      }),
    [activeOnly],
  );
  return { academicPeriodOptions: options, allAcademicPeriodOptions: allOptions, loading, activeId };
};
