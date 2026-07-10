import { useCallback, useState } from "react";

import { selectUserPermissions } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { EarlyAlertDeleteModal } from "./components/EarlyAlertDeleteModal";
import { EarlyAlertMarkAttendedModal } from "./components/EarlyAlertMarkAttendedModal";
import { EarlyAlertTable } from "./components/EarlyAlertTable";
import { EarlyAlertViewModal } from "./components/EarlyAlertViewModal";
import { EARLY_ALERT_PERMISSIONS } from "./early-alerts.constants";
import { useEarlyAlertController } from "./hooks/useEarlyAlertController";

import type { EarlyAlertT } from "./early-alerts.types";

export default function EarlyAlertPage() {
  const { items, isLoading, loadItems, remove, markAttended } =
    useEarlyAlertController();

  const permissions = useAppSelector(selectUserPermissions);
  const canDelete = hasPermission(permissions, EARLY_ALERT_PERMISSIONS.DELETE);

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleting, setDeleting] = useState<EarlyAlertT | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [markingAttended, setMarkingAttended] = useState<EarlyAlertT | null>(null);
  const [isMarkAttendedOpen, setIsMarkAttendedOpen] = useState(false);

  const openViewModal = useCallback((entity: EarlyAlertT) => {
    setViewingId(entity.id);
    setIsViewOpen(true);
  }, []);
  const closeViewModal = useCallback(() => {
    setIsViewOpen(false);
    setViewingId(null);
  }, []);
  const openDeleteModal = useCallback((entity: EarlyAlertT) => {
    setDeleting(entity);
    setIsDeleteOpen(true);
  }, []);
  const closeDeleteModal = useCallback(() => {
    setIsDeleteOpen(false);
    setDeleting(null);
  }, []);
  const openMarkAttended = useCallback((entity: EarlyAlertT) => {
    setMarkingAttended(entity);
    setIsMarkAttendedOpen(true);
  }, []);
  const closeMarkAttended = useCallback(() => {
    setIsMarkAttendedOpen(false);
    setMarkingAttended(null);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-text">
          Alertas Tempranas
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Gestiona las alertas tempranas del sistema
        </p>
      </div>

      <EarlyAlertTable
        data={items}
        isLoading={isLoading}
        loadData={loadItems}
        onView={openViewModal}
        onDelete={openDeleteModal}
        onMarkAttended={openMarkAttended}
        canDelete={canDelete}
      />

      <EarlyAlertViewModal
        isOpen={isViewOpen}
        entityId={viewingId}
        onClose={closeViewModal}
      />

      <EarlyAlertDeleteModal
        isOpen={isDeleteOpen}
        entity={deleting}
        onClose={closeDeleteModal}
        onSoftDelete={remove}
      />

      <EarlyAlertMarkAttendedModal
        isOpen={isMarkAttendedOpen}
        entity={markingAttended}
        onClose={closeMarkAttended}
        onMarkAttended={markAttended}
      />
    </div>
  );
}
