import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { RepresentativeDeleteModal } from "./components/RepresentativeDeleteModal";
import { RepresentativeFormModal } from "./components/RepresentativeFormModal";
import { RepresentativeTable } from "./components/RepresentativeTable";
import { RepresentativeViewModal } from "./components/RepresentativeViewModal";
import { useRepresentativesController } from "./hooks/useRepresentativesController";
import { useRepresentativesForm } from "./hooks/useRepresentativesForm";
import type { RepresentativeT } from "./representative.types";

export default function RepresentativesPage() {
  const {
    representatives,
    totalCount,
    isLoading,
    loadRepresentatives,
    createRepresentative,
    updateRepresentative,
    deleteRepresentative,
  } = useRepresentativesController();
  const {
    isOpen,
    isEdit,
    editingRepresentative,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  } = useRepresentativesForm({
    create: createRepresentative,
    update: updateRepresentative,
  });
  const [viewing, setViewing] = useState<RepresentativeT | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleting, setDeleting] = useState<RepresentativeT | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const openViewModal = useCallback((r: RepresentativeT) => {
    setViewing(r);
    setIsViewOpen(true);
  }, []);
  const closeViewModal = useCallback(() => {
    setViewing(null);
    setIsViewOpen(false);
  }, []);
  const openDeleteModal = useCallback((r: RepresentativeT) => {
    setDeleting(r);
    setIsDeleteOpen(true);
  }, []);
  const closeDeleteModal = useCallback(() => {
    setDeleting(null);
    setIsDeleteOpen(false);
  }, []);
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Representantes
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los representantes de estudiantes
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:bg-primary-hover"
        >
          <Plus className="size-4" />
          Nuevo Representante
        </button>
      </div>
      <RepresentativeTable
        representatives={representatives}
        totalCount={totalCount}
        isLoading={isLoading}
        loadRepresentatives={loadRepresentatives}
        onEdit={openModal}
        onView={openViewModal}
        onDelete={openDeleteModal}
      />
      <RepresentativeFormModal
        key={editingRepresentative?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingRepresentative={editingRepresentative}
        onSubmit={handleSubmit}
        submitErrors={submitErrors}
      />
      <RepresentativeViewModal
        isOpen={isViewOpen}
        representativeId={viewing?.id ?? null}
        onClose={closeViewModal}
      />
      <RepresentativeDeleteModal
        isOpen={isDeleteOpen}
        entity={deleting}
        onClose={closeDeleteModal}
        onSoftDelete={deleteRepresentative}
      />
    </div>
  );
}
