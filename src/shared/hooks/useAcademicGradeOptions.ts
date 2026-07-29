import { useState } from "react";

import { academicGradeService } from "@features/institutions/academic-grade/academic-grade.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useAcademicGradeOptions = (activeOnly = true) => {
  const [activeAcademicGradeId, setActiveAcademicGradeId] = useState<number | null>(null);
  const [allAcademicGradeOptions, setAllAcademicGradeOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await academicGradeService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveAcademicGradeId(active?.id ?? null);
      setAllAcademicGradeOptions(items.map((g) => ({ label: g.name, value: String(g.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (g) => ({ label: g.name, value: String(g.id) }),
  );
  return { academicGradeOptions: options, allAcademicGradeOptions, loading, activeAcademicGradeId };
};
