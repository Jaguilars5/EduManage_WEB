import { useEffect, useReducer } from "react";

import { catalogService } from "@features/catalogs";

export const useSpecialNeedsTypeOptions = () => {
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
    catalogService
      .list("specialNeedsTypes", { page: 1, pageSize: 100, isActive: true })
      .then(({ items }) => {
        if (!cancelled) {
          dispatch({
            type: "success",
            options: items.map((i) => ({ label: i.name, value: String(i.id) })),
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

  return { specialNeedsTypeOptions: options, loading };
};
