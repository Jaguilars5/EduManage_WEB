import { useState } from "react";

import { academicSubLevelService } from "@features/institutions/academic-sublevel/academic-sublevel.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useAcademicSubLevelOptions = (activeOnly = true) => {
  const [activeAcademicSubLevelId, setActiveAcademicSubLevelId] = useState<number | null>(null);
  const [allAcademicSubLevelOptions, setAllAcademicSubLevelOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await academicSubLevelService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveAcademicSubLevelId(active?.id ?? null);
      setAllAcademicSubLevelOptions(items.map((s) => ({ label: s.name, value: String(s.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (s) => ({ label: s.name, value: String(s.id) }),
  );
  return { academicSubLevelOptions: options, allAcademicSubLevelOptions, loading, activeAcademicSubLevelId };
};
