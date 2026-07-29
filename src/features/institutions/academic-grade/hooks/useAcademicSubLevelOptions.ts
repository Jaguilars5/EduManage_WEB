import { useAcademicSubLevelOptions as useSharedAcademicSubLevelOptions } from "@shared/hooks/useAcademicSubLevelOptions";

export const useAcademicSubLevelOptions = (activeOnly = true) => {
  const { academicSubLevelOptions, allAcademicSubLevelOptions, loading, activeAcademicSubLevelId } =
    useSharedAcademicSubLevelOptions(activeOnly);

  return { academicSubLevelOptions, allAcademicSubLevelOptions, loadingAcademicSubLevels: loading, activeAcademicSubLevelId };
};
