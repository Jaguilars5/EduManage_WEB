import { useState } from "react";

import { subjectService } from "@features/academic/subject/subject.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useSubjectOptions = (activeOnly = true) => {
  const [activeSubjectId, setActiveSubjectId] = useState<number | null>(null);
  const [allSubjectOptions, setAllSubjectOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const r = await subjectService.list({ page: 1, pageSize: 100 });
      const items = r.items;
      const active = items.find((i) => i.is_active);
      setActiveSubjectId(active?.id ?? null);
      setAllSubjectOptions(items.map((s) => ({ label: s.name, value: String(s.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (s) => ({ label: s.name, value: String(s.id) }),
  );
  return { subjectOptions: options, allSubjectOptions, loading, activeSubjectId };
};
