import { useState } from "react";

import { sectionService } from "@features/institutions/section/section.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useSectionOptions = (activeOnly = true) => {
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null);
  const [allSectionOptions, setAllSectionOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await sectionService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveSectionId(active?.id ?? null);
      setAllSectionOptions(
        items.map((section) => {
          const parts = [
            section.school_year_name,
            section.academic_grade_name,
            section.parallel,
          ]
            .filter(Boolean)
            .join(" - ");
          return {
            label: parts || `Sección ${section.id}`,
            value: String(section.id),
          };
        }),
      );
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (section) => {
      const parts = [
        section.school_year_name,
        section.academic_grade_name,
        section.parallel,
      ]
        .filter(Boolean)
        .join(" - ");
      return {
        label: parts || `Sección ${section.id}`,
        value: String(section.id),
      };
    },
  );
  return { sectionOptions: options, allSectionOptions, loading, activeSectionId };
};
