import { useEffect, useReducer } from "react";

import { catalogService } from "@features/catalogs";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";

export const useDocumentTypeOptions = () => {
  const [options, dispatch] = useReducer(
    (
      _s: SelectOptionT[],
      a: { type: "success"; options: SelectOptionT[] } | { type: "error" },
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
    catalogService
      .list("documentTypes", { page: 1, pageSize: 100, isActive: true })
      .then(({ items }) => {
        if (!cancelled) {
          dispatch({
            type: "success",
            options: items.map((d) => ({
              label: d.name,
              value: String(d.id),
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

  return { documentTypeOptions: options, loading };
};
