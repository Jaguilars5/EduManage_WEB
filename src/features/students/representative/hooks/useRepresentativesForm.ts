import { useCallback, useState } from "react";

import { unwrapMutation } from "@shared/utils/validationErrors";

import type { SubmitErrorState } from "@shared/utils/validationErrors";

import type { RepresentativesControllerT } from "./useRepresentativesController";
import type {
  RepresentativeFormValues,
  RepresentativeT,
} from "../representative.types";

interface UseRepresentativesFormArgs {
  create: RepresentativesControllerT["createRepresentative"];
  update: RepresentativesControllerT["updateRepresentative"];
}

export const useRepresentativesForm = ({
  create,
  update,
}: UseRepresentativesFormArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<RepresentativeT | null>(null);
  const [submitErrors, setSubmitErrors] = useState<SubmitErrorState>({
    general: [],
    validation: {},
  });
  const isEdit = !!editing;

  const openModal = useCallback((r?: RepresentativeT) => {
    setEditing(r ?? null);
    setSubmitErrors({ general: [], validation: {} });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditing(null);
    setSubmitErrors({ general: [], validation: {} });
  }, []);

  const handleSubmit = useCallback(
    async (values: RepresentativeFormValues) => {
      setSubmitErrors({ general: [], validation: {} });
      if (editing) {
        const {
          dni,
          names,
          last_names,
          email,
          phone,
          address,
          city,
          parish,
          document_type,
          is_active,
        } = values;
        const r = await unwrapMutation(
          {
            id: editing.id,
            data: {
              dni,
              names,
              last_names,
              email,
              phone,
              address,
              city,
              parish,
              document_type,
              is_active,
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
          student,
          kinship,
          dni,
          names,
          last_names,
          email,
          phone,
          address,
          city,
          parish,
          document_type,
        } = values;
        const r = await unwrapMutation(
          {
            student,
            kinship,
            document_number: dni,
            names,
            last_names,
            email,
            phone,
            address,
            city,
            parish,
            document_type,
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
    editingRepresentative: editing,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  };
};
