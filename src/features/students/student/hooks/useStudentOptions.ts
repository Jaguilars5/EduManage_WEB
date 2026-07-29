import { useEffect, useReducer } from "react";

import { studentService } from "../student.service";

export const useStudentOptions = () => {
  const [options, dispatch] = useReducer(
    (
      _s: { label: string; value: string }[],
      a:
        | { type: "success"; options: { label: string; value: string }[] }
        | { type: "error" },
    ) => {
      switch (a.type) {
        case "success":
          return a.options;
        case "error":
          return [];
      }
    },
    [],
  );
  const [loading, setLoading] = useReducer(
    (_s: boolean, a: { type: "loading" } | { type: "done" }) => {
      switch (a.type) {
        case "loading":
          return true;
        case "done":
          return false;
      }
    },
    true,
  );
  useEffect(() => {
    let cancelled = false;
    setLoading({ type: "loading" });
    studentService
      .list({ page: 1, pageSize: 100, is_active: true })
      .then(({ items }) => {
        if (!cancelled) {
          dispatch({
            type: "success",
            options: items.map((i) => ({
              label: i.full_name,
              value: String(i.id),
            })),
          });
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
  }, []);
  return { studentOptions: options, loading };
};
