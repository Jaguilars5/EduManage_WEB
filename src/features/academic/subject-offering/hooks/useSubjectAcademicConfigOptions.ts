import { useSubjectAcademicConfigOptions as useSharedSubjectAcademicConfigOptions } from "@shared/hooks/useSubjectAcademicConfigOptions";

export const useSubjectAcademicConfigOptions = (activeOnly = true) => {
  const { subjectAcademicConfigOptions, allSubjectAcademicConfigOptions, loading, activeSubjectAcademicConfigId } = useSharedSubjectAcademicConfigOptions(activeOnly);
  return { subjectAcademicConfigOptions, allSubjectAcademicConfigOptions, loadingSubjectAcademicConfigs: loading, activeSubjectAcademicConfigId };
};
