import { useSectionOptions as useSharedSectionOptions } from "@shared/hooks/useSectionOptions";

export const useSectionOptions = (activeOnly = true) => {
  const { sectionOptions, allSectionOptions, loading, activeSectionId } = useSharedSectionOptions(activeOnly);
  return { sectionOptions, allSectionOptions, loadingSections: loading, activeSectionId };
};
