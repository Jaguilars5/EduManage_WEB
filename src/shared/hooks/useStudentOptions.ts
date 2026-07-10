import { studentService } from "@features/students/student/student.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useStudentOptions = () => {
  const { options, loading } = useCatalogOptions(
    async () => {
      const result = await studentService.list({ page: 1, pageSize: 100 });
      return result.items;
    },
    [],
    (student) => ({
      label: student.full_name,
      value: String(student.id),
    }),
  );
  return { studentOptions: options, loading };
};
