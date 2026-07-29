import { useSubjectOptions as useSharedSubjectOptions } from "@shared/hooks/useSubjectOptions";

export const useSubjectOptions = (activeOnly = true) => {
  const { subjectOptions, allSubjectOptions, loading, activeSubjectId } = useSharedSubjectOptions(activeOnly);
  return { subjectOptions, allSubjectOptions, loadingSubjects: loading, activeSubjectId };
};
