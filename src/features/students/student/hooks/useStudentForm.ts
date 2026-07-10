import { useCallback, useState } from "react";

import { unwrapMutation } from "@shared/utils/validationErrors";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

import type { StudentFormValues, StudentT } from "../student.types";
import type { StudentControllerT } from "./useStudentController";

interface UseStudentFormArgs {
  create: StudentControllerT["createStudent"];
  update: StudentControllerT["updateStudent"];
}

export const useStudentForm = ({ create, update }: UseStudentFormArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<StudentT | null>(null);
  const [submitErrors, setSubmitErrors] = useState<SubmitErrorState>({
    general: [],
    validation: {},
  });
  const isEdit = !!editing;

  const openModal = useCallback((s?: StudentT) => {
    setEditing(s ?? null);
    setSubmitErrors({ general: [], validation: {} });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditing(null);
    setSubmitErrors({ general: [], validation: {} });
  }, []);

  const handleSubmit = useCallback(
    async (values: StudentFormValues) => {
      setSubmitErrors({ general: [], validation: {} });
      if (editing) {
        const {
          parish,
          document_number,
          names,
          last_names,
          birth_date,
          email,
          phone,
          document_type,
          special_needs_type,
          has_special_needs,
          ...rest
        } = values;
        const r = await unwrapMutation(
          {
            id: editing.id,
            data: {
              ...rest,
              parish: parish ?? undefined,
              document_number: document_number || undefined,
              names: names || undefined,
              last_names: last_names || undefined,
              birth_date: birth_date || undefined,
              email: email || undefined,
              phone: phone || undefined,
              document_type: document_type ?? undefined,
              special_needs_type: special_needs_type ?? undefined,
              has_special_needs: has_special_needs ?? undefined,
            },
          },
          update,
        );
        if (r.ok) {
          closeModal();
          return;
        }
        setSubmitErrors(r.errors);
      } else {
        const {
          document_number,
          names,
          last_names,
          birth_date,
          email,
          phone,
          parish,
          document_type,
          has_special_needs,
          special_needs_type,
        } = values;
        const r = await unwrapMutation(
          {
            document_number,
            names,
            last_names,
            birth_date: birth_date || undefined,
            email: email || undefined,
            phone: phone || undefined,
            parish: parish ?? undefined,
            document_type: document_type ?? undefined,
            has_special_needs: has_special_needs ?? undefined,
            special_needs_type: special_needs_type ?? undefined,
          },
          create,
        );
        if (r.ok) {
          closeModal();
          return;
        }
        setSubmitErrors(r.errors);
      }
    },
    [editing, create, update, closeModal],
  );

  return {
    isOpen,
    isEdit,
    editingStudent: editing,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  };
};
