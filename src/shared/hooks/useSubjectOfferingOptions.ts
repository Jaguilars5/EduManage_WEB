import { useState } from "react";

import { subjectOfferingService } from "@features/academic/subject-offering/subject-offering.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useSubjectOfferingOptions = (activeOnly = true) => {
  const [activeSubjectOfferingId, setActiveSubjectOfferingId] = useState<number | null>(null);
  const [allSubjectOfferingOptions, setAllSubjectOfferingOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const r = await subjectOfferingService.list({ page: 1, pageSize: 100 });
      const items = r.items;
      const active = items.find((i) => i.is_active);
      setActiveSubjectOfferingId(active?.id ?? null);
      setAllSubjectOfferingOptions(items.map((o) => ({ label: o.subject_academic_config_name, value: String(o.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (o) => ({ label: o.subject_academic_config_name, value: String(o.id) }),
  );
  return { subjectOfferingOptions: options, allSubjectOfferingOptions, loading, activeSubjectOfferingId };
};
