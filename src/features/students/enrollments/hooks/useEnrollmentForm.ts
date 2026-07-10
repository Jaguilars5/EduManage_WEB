import { useCallback, useState } from "react";

import { unwrapMutation } from "@shared/utils/validationErrors";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

import type { EnrollmentsControllerT } from "./useEnrollmentsController";
import type { EnrollmentFormValues, EnrollmentT } from "../enrollments.types";

interface UseEnrollmentFormArgs {
  update: EnrollmentsControllerT["updateEnrollment"];
}

export const useEnrollmentForm = ({ update }: UseEnrollmentFormArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<EnrollmentT | null>(null);
  const [submitErrors, setSubmitErrors] = useState<SubmitErrorState>({
    general: [],
    validation: {},
  });
  const isEdit = !!editing;

  const openModal = useCallback((e?: EnrollmentT) => {
    setEditing(e ?? null);
    setSubmitErrors({ general: [], validation: {} });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditing(null);
    setSubmitErrors({ general: [], validation: {} });
  }, []);

  const handleSubmit = useCallback(
    async (values: EnrollmentFormValues) => {
      setSubmitErrors({ general: [], validation: {} });
      if (!editing) return;
      const r = await unwrapMutation(
        { id: editing.id, data: values },
        update,
      );
      if (r.ok) {
        closeModal();
        return;
      }
      setSubmitErrors(r.errors);
    },
    [editing, update, closeModal],
  );

  return {
    isOpen,
    isEdit,
    editingEnrollment: editing,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  };
};
