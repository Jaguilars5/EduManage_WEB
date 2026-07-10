import { roleService } from "@features/iam/roles/roles.service";

import { useCatalogOptions } from "./useCatalogOptions";

export const useRoleOptions = () => {
  const { options, loading } = useCatalogOptions(
    () => roleService.list({ page: 1, pageSize: 100 }),
    [],
    (role) => ({ label: role.name, value: String(role.id) }),
  );
  return { roleOptions: options, loading };
};
