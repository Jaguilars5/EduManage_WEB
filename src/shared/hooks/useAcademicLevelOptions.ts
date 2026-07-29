import { useState } from "react";

import { academicLevelService } from "@features/institutions/academic-level/academic-level.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useAcademicLevelOptions = (activeOnly = true) => {
  const [activeAcademicLevelId, setActiveAcademicLevelId] = useState<number | null>(null);
  const [allAcademicLevelOptions, setAllAcademicLevelOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await academicLevelService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveAcademicLevelId(active?.id ?? null);
      setAllAcademicLevelOptions(items.map((l) => ({ label: l.name, value: String(l.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (l) => ({ label: l.name, value: String(l.id) }),
  );
  return { academicLevelOptions: options, allAcademicLevelOptions, loading, activeAcademicLevelId };
};
