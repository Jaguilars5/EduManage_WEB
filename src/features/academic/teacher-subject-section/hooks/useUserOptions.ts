import { useEffect, useState } from "react";

import { apiClient } from "@shared/services/api.client";

import { TEACHER_ENDPOINTS } from "../teacher-subject-section.constants";

import type { ResponseApi } from "@shared/types/api.response.types";

import type { UserT } from "@features/iam/users/users.types";

interface Option {
  label: string;
  value: string;
}

export const useUserOptions = (activeOnly = true) => {
  const [userOptions, setUserOptions] = useState<Option[]>([]);
  const [loadingUsers, setLoading] = useState(true);
  const [activeUserId, setActiveUserId] = useState<number | null>(null);

  const [allUserOptions, setAllUserOptions] = useState<Option[]>([]);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<ResponseApi<UserT[]>>(`${TEACHER_ENDPOINTS.LIST}`)
      .then(({ data }) => {
        if (!cancelled) {
          const rawItems = data.data;
          const filtered = activeOnly
            ? rawItems.filter((i) => i.is_active)
            : rawItems;
          const buildOpts = (source: typeof rawItems) =>
            source.map((i) => {
              const fullName = `${i.names} ${i.last_names}`.trim();
              return {
                label: fullName || i.email || `Usuario ${i.id}`,
                value: String(i.id),
              };
            });
          setUserOptions(buildOpts(filtered));
          setAllUserOptions(buildOpts(rawItems));
          const active = rawItems.find((i) => i.is_active);
          setActiveUserId(active?.id ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeOnly]);

  return { userOptions, allUserOptions, loadingUsers, activeUserId };
};
