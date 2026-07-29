import { useSchoolYearOptions as useSharedSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";

export const useSchoolYearOptions = () => {
  const { schoolYearOptions, loading, activeSchoolYearId } = useSharedSchoolYearOptions(false);
  return { schoolYearOptions, loadingSchoolYears: loading, activeSchoolYearId: activeSchoolYearId ?? undefined };
};
