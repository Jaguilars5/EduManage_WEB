import { Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppSelector } from "@shared/redux/hooks";
import { selectUserPermissions } from "@features/auth/auth.slice";
import { hasPermission } from "@shared/utils/permissions";
import { STUDENT_PERMISSIONS } from "./student.constants";

import { STUDENTS_ROUTES } from "@features/students/students.routes";
import type { StudentT } from "./student.types";

import { StudentDeleteModal } from "./components/StudentDeleteModal";
import { StudentFormModal } from "./components/StudentFormModal";
import { StudentTable } from "./components/StudentTable";
import { StudentViewModal } from "./components/StudentViewModal";
import { useStudentController } from "./hooks/useStudentController";
import { useStudentForm } from "./hooks/useStudentForm";

export default function StudentsPage() {
  const navigate = useNavigate();
  const userPermissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(userPermissions, STUDENT_PERMISSIONS.CREATE);
  const {
    students,
    totalCount,
    isLoading,
    loadStudents,
    createStudent,
    updateStudent,
    deleteStudent,
  } = useStudentController();
  const {
    isOpen,
    isEdit,
    editingStudent,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  } = useStudentForm({ create: createStudent, update: updateStudent });
  const [viewing, setViewing] = useState<StudentT | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleting, setDeleting] = useState<StudentT | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const openViewModal = useCallback((s: StudentT) => {
    setViewing(s);
    setIsViewOpen(true);
  }, []);
  const closeViewModal = useCallback(() => {
    setViewing(null);
    setIsViewOpen(false);
  }, []);
  const openDeleteModal = useCallback((s: StudentT) => {
    setDeleting(s);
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
            Estudiantes
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los estudiantes
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => navigate(STUDENTS_ROUTES.STUDENT_CREATE)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm hover:bg-primary-hover transition-colors"
          >
            <Plus className="size-4" />
            Nuevo Estudiante
          </button>
        )}
      </div>
      <StudentTable
        students={students}
        totalCount={totalCount}
        isLoading={isLoading}
        loadStudents={loadStudents}
        onEdit={openModal}
        onView={openViewModal}
        onDelete={openDeleteModal}
      />
      <StudentFormModal
        key={editingStudent?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingStudent={editingStudent}
        onSubmit={handleSubmit}
        submitErrors={submitErrors}
      />
      <StudentViewModal
        isOpen={isViewOpen}
        studentId={viewing?.id ?? null}
        onClose={closeViewModal}
      />
      <StudentDeleteModal
        isOpen={isDeleteOpen}
        entity={deleting}
        onClose={closeDeleteModal}
        onSoftDelete={deleteStudent}
      />
    </div>
  );
}
