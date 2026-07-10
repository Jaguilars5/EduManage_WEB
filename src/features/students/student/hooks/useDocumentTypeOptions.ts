import { useEffect, useReducer } from "react";

import { apiClient } from "@shared/services/api.client";

import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";

interface DocumentTypeT {
  id: number;
  name: string;
}

export const useDocumentTypeOptions = () => {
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
    let cancelled = false;
    setLoading({ type: "loading" });
    apiClient
      .get("/api/people/document-types/?page_size=100")
      .then(({ data }) => {
        if (!cancelled) {
          const results = data.data?.results ?? data.data ?? [];
          dispatch({
            type: "success",
            options: results.map((d: DocumentTypeT) => ({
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
