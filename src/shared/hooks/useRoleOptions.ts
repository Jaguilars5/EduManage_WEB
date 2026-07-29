import { useState } from "react";

import { roleService } from "@features/iam/roles/roles.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useRoleOptions = (activeOnly = true) => {
  const [activeRoleId, setActiveRoleId] = useState<number | null>(null);
  const [allRoleOptions, setAllRoleOptions] = useState<{ label: string; value: string }[]>([]);
  const { options, loading } = useCatalogOptions(
    async () => {
      const items = await roleService.list({ page: 1, pageSize: 100 });
      const active = items.find((i) => i.is_active);
      setActiveRoleId(active?.id ?? null);
      setAllRoleOptions(items.map((role) => ({ label: role.name, value: String(role.id) })));
      return activeOnly ? items.filter((i) => i.is_active) : items;
    },
    [activeOnly],
    (role) => ({ label: role.name, value: String(role.id) }),
  );
  return { roleOptions: options, allRoleOptions, loading, activeRoleId };
};
