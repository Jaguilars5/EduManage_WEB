import { useAcademicLevelOptions as useSharedAcademicLevelOptions } from "@shared/hooks/useAcademicLevelOptions";

export const useAcademicLevelOptions = (activeOnly = true) => {
  const { academicLevelOptions, allAcademicLevelOptions, loading, activeAcademicLevelId } =
    useSharedAcademicLevelOptions(activeOnly);

  return { academicLevelOptions, allAcademicLevelOptions, loadingAcademicLevels: loading, activeAcademicLevelId };
};
