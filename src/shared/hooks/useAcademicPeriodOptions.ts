import { useState } from "react";

import { academicPeriodService } from "@features/academic/academic-period/academic-period.service";

import { useCatalogOptions } from "./useCatalogOptions";

import type { AcademicPeriodT } from "@features/academic/academic-period/academic-period.types";
import type { AcademicPeriodRangeOption } from "@features/academic/academic-period/academic-period.utils";

export const useAcademicPeriodOptions = (activeOnly = true, schoolYearId?: number) => {
  const [activeAcademicPeriodId, setActiveAcademicPeriodId] = useState<number | null>(null);
  const [allAcademicPeriodOptions, setAllAcademicPeriodOptions] = useState<AcademicPeriodRangeOption[]>([]);
  const { options, loading } = useCatalogOptions<
    AcademicPeriodT,
    AcademicPeriodRangeOption
  >(
    async () => {
      const filters: { school_year?: number } = {};
      if (schoolYearId) filters.school_year = schoolYearId;
      const r = await academicPeriodService.list({ page: 1, pageSize: 100, filters });
      const items = r.items;
      const active = items.find((i) => i.is_active);
      setActiveAcademicPeriodId(active?.id ?? null);
      setAllAcademicPeriodOptions(
        items.map((period): AcademicPeriodRangeOption => ({
          label: period.name,
          value: String(period.id),
          startDate: period.start_date,
          endDate: period.end_date,
        })),
      );
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly, schoolYearId],
    (period): AcademicPeriodRangeOption => ({
      label: period.name,
      value: String(period.id),
      startDate: period.start_date,
      endDate: period.end_date,
    }),
  );
  return { academicPeriodOptions: options, allAcademicPeriodOptions, loading, activeAcademicPeriodId };
};
