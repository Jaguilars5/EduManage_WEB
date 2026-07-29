import { useAcademicPeriodOptions as useSharedAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";

export const useAcademicPeriodOptions = (activeOnly = true) => {
  const { academicPeriodOptions, allAcademicPeriodOptions, loading, activeAcademicPeriodId } =
    useSharedAcademicPeriodOptions(activeOnly);

  return { academicPeriodOptions, allAcademicPeriodOptions, loadingAcademicPeriods: loading, activeAcademicPeriodId };
};
