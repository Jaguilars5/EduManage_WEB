import { useState } from "react";

import { schoolYearService } from "@features/institutions/school-year/school-year.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useSchoolYearOptions = (activeOnly = true) => {
  const [activeSchoolYearId, setActiveSchoolYearId] = useState<number | null>(null);
  const [allSchoolYearOptions, setAllSchoolYearOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await schoolYearService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveSchoolYearId(active?.id ?? null);
      setAllSchoolYearOptions(items.map((y) => ({ label: y.name ?? "", value: String(y.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (y) => ({ label: y.name ?? "", value: String(y.id) }),
  );
  return { schoolYearOptions: options, allSchoolYearOptions, loading, activeSchoolYearId };
};
