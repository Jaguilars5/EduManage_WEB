import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { selectUserPermissions } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { CLASS_SCHEDULE_PERMISSIONS } from "./class-schedule.constants";
import { ClassScheduleDeleteModal } from "./components/ClassScheduleDeleteModal";
import { ClassScheduleFormModal } from "./components/ClassScheduleFormModal";
import { ClassScheduleTable } from "./components/ClassScheduleTable";
import { ClassScheduleViewModal } from "./components/ClassScheduleViewModal";
import { useClassScheduleController } from "./hooks/useClassScheduleController";
import { useClassScheduleForm } from "./hooks/useClassScheduleForm";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";
import { useTeacherSubjectSectionOptions } from "./hooks/useTeacherSubjectSectionOptions";

import type { ClassScheduleT } from "./class-schedule.types";

export default function ClassSchedulesPage() {
  const { allSchoolYearOptions, activeSchoolYearId } = useSchoolYearOptions();
  const { teacherSubjectSectionOptions: allTeacherSubjectSectionOptions } = useTeacherSubjectSectionOptions(false);
  const { teacherSubjectSectionOptions } = useTeacherSubjectSectionOptions();

  const {
    classSchedules,
    totalCount,
    isLoading,
    loadClassSchedules,
    createClassSchedule,
    updateClassSchedule,
    deleteClassSchedule,
  } = useClassScheduleController();

  const {
    isOpen,
    isEdit,
    editingClassSchedule,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  } = useClassScheduleForm({
    create: createClassSchedule,
    update: updateClassSchedule,
  });

  const permissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(
    permissions,
    CLASS_SCHEDULE_PERMISSIONS.CREATE,
  );
  const canEdit = hasPermission(permissions, CLASS_SCHEDULE_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(
    permissions,
    CLASS_SCHEDULE_PERMISSIONS.DELETE,
  );

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  const [deletingEntity, setDeletingEntity] = useState<ClassScheduleT | null>(
    null,
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const openViewModal = useCallback((schedule: ClassScheduleT) => {
    setViewingId(schedule.id);
    setIsViewOpen(true);
  }, []);

  const closeViewModal = useCallback(() => {
    setIsViewOpen(false);
    setViewingId(null);
  }, []);

  const openDeleteModal = useCallback((schedule: ClassScheduleT) => {
    setDeletingEntity(schedule);
    setIsDeleteOpen(true);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setIsDeleteOpen(false);
    setDeletingEntity(null);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Horarios Academicos
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los horarios de clases
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="size-4" />
            Nuevo Horario
          </button>
        )}
      </div>

      <ClassScheduleTable
        classSchedules={classSchedules}
        totalCount={totalCount}
        isLoading={isLoading}
        loadClassSchedules={loadClassSchedules}
        allTeacherSubjectSectionOptions={allTeacherSubjectSectionOptions}
        allSchoolYearOptions={allSchoolYearOptions}
        defaultSchoolYearId={activeSchoolYearId}
        onEdit={openModal}
        onView={openViewModal}
        onDelete={openDeleteModal}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      <ClassScheduleFormModal
        key={editingClassSchedule?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingClassSchedule={editingClassSchedule}
        teacherSubjectSectionOptions={teacherSubjectSectionOptions}
        submitErrors={submitErrors}
        onSubmit={handleSubmit}
      />

      <ClassScheduleViewModal
        isOpen={isViewOpen}
        scheduleId={viewingId}
        onClose={closeViewModal}
      />

      <ClassScheduleDeleteModal
        isOpen={isDeleteOpen}
        entity={deletingEntity}
        onClose={closeDeleteModal}
        onSoftDelete={deleteClassSchedule}
      />
    </div>
  );
}
