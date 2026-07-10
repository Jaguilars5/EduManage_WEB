import { useEffect, useReducer } from "react";

import { apiClient } from "@shared/services/api.client";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";

interface ParishT {
  id: number;
  name: string;
}

export const useParishOptions = (cityId: string) => {
  const [options, dispatch] = useReducer(
    (
      _s: SelectOptionT[],
      a:
        | { type: "success"; options: SelectOptionT[] }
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
    if (!cityId) {
      dispatch({ type: "success", options: [] });
      return;
    }
    let cancelled = false;
    setLoading({ type: "loading" });
    apiClient
      .get(`/api/people/parishes/?city=${cityId}&page_size=100`)
      .then(({ data }) => {
        if (!cancelled) {
          const results = data.data?.results ?? data.data ?? [];
          dispatch({
            type: "success",
            options: results.map((p: ParishT) => ({
              label: p.name,
              value: String(p.id),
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
  }, [cityId]);

  return { parishOptions: options, loading };
};
