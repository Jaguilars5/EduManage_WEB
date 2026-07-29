import { useState } from "react";

import { subjectAcademicConfigService } from "@features/academic/subject-academic-config/subject-academic-config.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useSubjectAcademicConfigOptions = (activeOnly = true) => {
  const [activeSubjectAcademicConfigId, setActiveSubjectAcademicConfigId] = useState<number | null>(null);
  const [allSubjectAcademicConfigOptions, setAllSubjectAcademicConfigOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const r = await subjectAcademicConfigService.list({ page: 1, pageSize: 100 });
      const items = r.items;
      const active = items.find((i) => i.is_active);
      setActiveSubjectAcademicConfigId(active?.id ?? null);
      setAllSubjectAcademicConfigOptions(items.map((c) => ({ label: c.subject_name, value: String(c.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (c) => ({ label: c.subject_name, value: String(c.id) }),
  );
  return { subjectAcademicConfigOptions: options, allSubjectAcademicConfigOptions, loading, activeSubjectAcademicConfigId };
};
