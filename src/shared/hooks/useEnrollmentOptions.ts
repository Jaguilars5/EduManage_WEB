import { enrollmentService } from "@features/students/enrollments/enrollments.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useEnrollmentOptions = () => {
  const { options, loading } = useCatalogOptions(
    async () => {
      const result = await enrollmentService.list({ page: 1, pageSize: 100 });
      return result.items;
    },
    [],
    (enrollment) => ({
      label: enrollment.student_name ?? `Matrícula ${enrollment.id}`,
      value: String(enrollment.id),
    }),
  );
  return { enrollmentOptions: options, loading };
};
