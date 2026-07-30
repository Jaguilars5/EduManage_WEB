import { useState } from "react";

import { enrollmentService } from "@features/students/enrollments/enrollments.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useEnrollmentOptions = (activeOnly = true) => {
  const [activeEnrollmentId, setActiveEnrollmentId] = useState<number | null>(null);
  const [allEnrollmentOptions, setAllEnrollmentOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const result = await enrollmentService.list({ page: 1, pageSize: 100 });
      const items = result.items;
      const active = items.find((i) => i.enrollment_status === "ACT");
      setActiveEnrollmentId(active?.id ?? null);
      setAllEnrollmentOptions(items.map((enrollment) => ({
        label: enrollment.student_name ?? `Matrícula ${enrollment.id}`,
        value: String(enrollment.id),
      })));
      return activeOnly
        ? items.filter((i) => i.enrollment_status === "ACT")
        : items;
    },
    [activeOnly],
    (enrollment) => ({
      label: enrollment.student_name ?? `Matrícula ${enrollment.id}`,
      value: String(enrollment.id),
    }),
  );
  return { enrollmentOptions: options, allEnrollmentOptions, loading, activeEnrollmentId };
};
