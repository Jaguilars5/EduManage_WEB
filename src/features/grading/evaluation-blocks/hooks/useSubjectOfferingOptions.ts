import { useSubjectOfferingOptions as useSharedSubjectOfferingOptions } from "@shared/hooks/useSubjectOfferingOptions";

export const useSubjectOfferingOptions = (activeOnly = true) => {
  const { subjectOfferingOptions, allSubjectOfferingOptions, loading, activeSubjectOfferingId } =
    useSharedSubjectOfferingOptions(activeOnly);

  return { subjectOfferingOptions, allSubjectOfferingOptions, loadingSubjectOfferings: loading, activeSubjectOfferingId };
};
