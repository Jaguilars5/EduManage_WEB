import { useState } from "react";

import { studentService } from "@features/students/student/student.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useStudentOptions = (activeOnly = true) => {
  const [activeStudentId, setActiveStudentId] = useState<number | null>(null);
  const [allStudentOptions, setAllStudentOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const result = await studentService.list({ page: 1, pageSize: 100 });
      const items = result.items;
      const active = items.find((i) => i.is_active);
      setActiveStudentId(active?.id ?? null);
      setAllStudentOptions(items.map((student) => ({
        label: student.full_name,
        value: String(student.id),
      })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (student) => ({
      label: student.full_name,
      value: String(student.id),
    }),
  );
  return { studentOptions: options, allStudentOptions, loading, activeStudentId };
};
