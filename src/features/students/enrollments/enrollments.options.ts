import { useSectionOptions } from "@shared/hooks/useSectionOptions";
import { useStudentOptions } from "@shared/hooks/useStudentOptions";

import { ENROLLMENT_STATUS_SELECT_OPTIONS } from "./enrollments.utils";

export const useEnrollmentFilterCatalogs = () => {
  const { sectionOptions } = useSectionOptions();
  const { studentOptions } = useStudentOptions();

  const statusOptions = ENROLLMENT_STATUS_SELECT_OPTIONS;

  return { sectionOptions, studentOptions, statusOptions };
};
