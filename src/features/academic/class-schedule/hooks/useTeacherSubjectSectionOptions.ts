import { useEffect, useReducer, useState } from "react";

import {
    teacherSubjectSectionService
} from "@features/academic/teacher-subject-section/teacher-subject-section.service";

interface Option {
  label: string;
  value: string;
}

export const useTeacherSubjectSectionOptions = (activeOnly = true) => {
  const [teacherSubjectSectionOptions, dispatch] = useReducer(
    (
      _state: Option[],
      action: { type: "success"; options: Option[] } | { type: "error" },
    ) => (action.type === "success" ? action.options : []),
    [],
  );
  const [loadingTeacherSubjectSections, setLoading] = useReducer(
    (_state: boolean, action: { type: "loading" } | { type: "done" }) =>
      action.type === "loading",
    true,
  );
  const [activeTeacherSubjectSectionId, setActiveId] = useState<number | null>(
    null,
  );
  const [allTeacherSubjectSectionOptions, setAllTeacherSubjectSectionOptions] = useState<Option[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading({ type: "loading" });
    teacherSubjectSectionService
      .list({ page: 1, pageSize: 100 })
      .then(({ items }) => {
        if (!cancelled) {
          const rawItems = items;
          const filtered = activeOnly
            ? rawItems.filter((item) => item.is_active)
            : rawItems;
          const buildOpts = (source: typeof rawItems) =>
            source.map((item) => ({
              label:
                [
                  item.user_name,
                  item.subject_offering_subject_name ??
                    item.subject_offering_name,
                  item.subject_offering_section_name,
                ]
                  .filter(Boolean)
                  .join(" · ") || `Asignación ${item.id}`,
              value: String(item.id),
            }));
          dispatch({
            type: "success",
            options: buildOpts(filtered),
          });
          setAllTeacherSubjectSectionOptions(buildOpts(rawItems));
          const active = rawItems.find((item) => item.is_active);
          setActiveId(active?.id ?? null);
          setLoading({ type: "done" });
        }
      })
      .catch(() => {
        if (!cancelled) {
          dispatch({ type: "error" });
          setLoading({ type: "done" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeOnly]);

  return {
    teacherSubjectSectionOptions,
    allTeacherSubjectSectionOptions,
    loadingTeacherSubjectSections,
    activeTeacherSubjectSectionId,
  };
};
