import { useCallback, useState } from "react";

import { unwrapMutation } from "@shared/utils/validationErrors";

import type { SubmitErrorState } from "@shared/utils/validationErrors";
import type {
  TeacherCreateFormValues,
  TeacherEditFormValues,
  TeacherT,
} from "../teachers.types";
import type { TeachersControllerT } from "./useTeachersController";

interface UseFormArgs {
  create: TeachersControllerT["createTeacher"];
  update: TeachersControllerT["updateTeacher"];
}

export const useTeachersForm = ({ create, update }: UseFormArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TeacherT | null>(null);
  const [submitErrors, setSubmitErrors] = useState<SubmitErrorState>({
    general: [],
    validation: {},
  });

  const isEdit = !!editingItem;

  const openModal = useCallback((entity?: TeacherT) => {
    setEditingItem(entity ?? null);
    setSubmitErrors({ general: [], validation: {} });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditingItem(null);
    setSubmitErrors({ general: [], validation: {} });
  }, []);

  const handleCreate = useCallback(
    async (values: TeacherCreateFormValues) => {
      setSubmitErrors({ general: [], validation: {} });
      const result = await unwrapMutation(
        {
          document_number: values.document_number,
          names: values.names,
          last_names: values.last_names,
          email: values.email,
          birth_date: values.birth_date || undefined,
          phone: values.phone || undefined,
          document_type: values.document_type ?? undefined,
          parish: values.parish ?? undefined,
        },
        create,
      );
      if (result.ok) {
        closeModal();
        return;
      }
      setSubmitErrors(result.errors);
    },
    [create, closeModal],
  );

  const handleUpdate = useCallback(
    async (values: TeacherEditFormValues) => {
      if (!editingItem) return;
      setSubmitErrors({ general: [], validation: {} });
      const result = await unwrapMutation(
        {
          id: editingItem.id,
          data: {
            document_number: values.document_number,
            names: values.names,
            last_names: values.last_names,
            email: values.email,
            birth_date: values.birth_date || undefined,
            phone: values.phone || undefined,
            document_type: values.document_type ?? undefined,
            parish: values.parish ?? undefined,
          },
        },
        update,
      );
      if (result.ok) {
        closeModal();
        return;
      }
      setSubmitErrors(result.errors);
    },
    [editingItem, update, closeModal],
  );

  return {
    isOpen,
    isEdit,
    editingItem,
    submitErrors,
    openModal,
    closeModal,
    handleCreate,
    handleUpdate,
  };
};
