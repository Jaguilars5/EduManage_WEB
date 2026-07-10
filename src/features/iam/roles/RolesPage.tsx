import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { selectUserPermissions } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { RolesFormModal } from "./components/RolesFormModal";
import { RolesTable } from "./components/RolesTable";
import { RolesViewModal } from "./components/RolesViewModal";
import { useRoleController } from "./hooks/useRoleController";
import { useRoleForm } from "./hooks/useRoleForm";
import { ROLE_PERMISSIONS } from "./roles.constants";

import type { RoleT } from "./roles.types";

export default function RolesPage() {
  const {
    roles,
    isLoading,
    loadRoles,
    createRole,
    updateRole,
    assignPermissions,
  } = useRoleController();

  const {
    isOpen,
    isEdit,
    editingItem,
    openModal,
    closeModal,
  } = useRoleForm({ create: createRole, update: updateRole });

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  const userPermissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(userPermissions, ROLE_PERMISSIONS.CREATE);
  const canEdit = hasPermission(userPermissions, ROLE_PERMISSIONS.UPDATE);

  const openViewModal = useCallback((entity: RoleT) => {
    setViewingId(entity.id);
    setIsViewOpen(true);
  }, []);

  const closeViewModal = useCallback(() => {
    setIsViewOpen(false);
    setViewingId(null);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Roles</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los roles y sus permisos
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="size-4" />
            Nuevo Rol
          </button>
        )}
      </div>

      <RolesTable
        data={roles}
        isLoading={isLoading}
        loadData={loadRoles}
        onEdit={openModal}
        onView={openViewModal}
        canEdit={canEdit}
      />

      <RolesFormModal
        key={editingItem?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingItem={editingItem}
        createRole={createRole}
        updateRole={updateRole}
        assignPermissions={assignPermissions}
      />

      <RolesViewModal
        isOpen={isViewOpen}
        entityId={viewingId}
        onClose={closeViewModal}
      />
    </div>
  );
}
