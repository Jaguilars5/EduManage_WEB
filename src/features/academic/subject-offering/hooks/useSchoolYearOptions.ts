import { useSchoolYearOptions as useSharedSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";

export const useSchoolYearOptions = (activeOnly = true) => {
  const { schoolYearOptions, allSchoolYearOptions, loading, activeSchoolYearId } = useSharedSchoolYearOptions(activeOnly);
  return { schoolYearOptions, allSchoolYearOptions, loadingSchoolYears: loading, activeSchoolYearId };
};
