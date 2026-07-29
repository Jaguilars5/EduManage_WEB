import { useAcademicGradeOptions as useSharedAcademicGradeOptions } from "@shared/hooks/useAcademicGradeOptions";

export const useAcademicGradeOptions = (activeOnly = true) => {
  const { academicGradeOptions, allAcademicGradeOptions, loading, activeAcademicGradeId } =
    useSharedAcademicGradeOptions(activeOnly);

  return { academicGradeOptions, allAcademicGradeOptions, loadingAcademicGrades: loading, activeAcademicGradeId };
};
