import { X } from "lucide-react";
import { useEffect, useReducer } from "react";

import { DetailRow } from "@shared/components/DetailRow";
import { apiClient } from "@shared/services/api.client";

import { TEACHERS_ENDPOINTS } from "../teachers.constants";

import type { TeacherT } from "../teachers.types";

interface Props {
  isOpen: boolean;
  entityId: number | null;
  onClose: () => void;
}

interface State {
  loading: boolean;
  teacher: TeacherT | null;
  error: string | null;
}

type Action =
  | { type: "loading" }
  | { type: "success"; teacher: TeacherT }
  | { type: "error"; msg: string }
  | { type: "close" };

const reducer = (_state: State, action: Action): State => {
  switch (action.type) {
    case "loading":
      return { loading: true, teacher: null, error: null };
    case "success":
      return { loading: false, teacher: action.teacher, error: null };
    case "error":
      return { loading: false, teacher: null, error: action.msg };
    case "close":
      return { loading: false, teacher: null, error: null };
  }
};

export const TeachersViewModal = ({ isOpen, entityId, onClose }: Props) => {
  const [state, dispatch] = useReducer(reducer, {
    loading: false,
    teacher: null,
    error: null,
  });

  useEffect(() => {
    if (!isOpen || !entityId) {
      dispatch({ type: "close" });
      return;
    }
    dispatch({ type: "loading" });
    apiClient
      .get(TEACHERS_ENDPOINTS.GET(entityId))
      .then(({ data }) => dispatch({ type: "success", teacher: data.data }))
      .catch(() =>
        dispatch({ type: "error", msg: "Error al cargar el docente" }),
      );
  }, [isOpen, entityId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="text-lg font-semibold text-text">
            Detalle del Docente
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="space-y-3 p-5">
          {state.loading && (
            <p className="text-sm text-text-secondary">Cargando...</p>
          )}
          {state.error && <p className="text-sm text-danger">{state.error}</p>}
          {state.teacher && (
            <div className="space-y-3">
              <DetailRow
                icon={<></>}
                label="Usuario"
                value={state.teacher.username}
              />
              <DetailRow
                icon={<></>}
                label="Nombres"
                value={`${state.teacher.names} ${state.teacher.last_names}`}
              />
              <DetailRow
                icon={<></>}
                label="Documento"
                value={state.teacher.dni}
              />
              <DetailRow
                icon={<></>}
                label="Email"
                value={state.teacher.email}
              />
              <DetailRow
                icon={<></>}
                label="Rol"
                value={state.teacher.role ?? "—"}
              />
              <DetailRow
                icon={<></>}
                label="Estado"
                value={state.teacher.is_active ? "Activo" : "Inactivo"}
              />
              <DetailRow
                icon={<></>}
                label="Creado"
                value={new Date(state.teacher.created_at).toLocaleDateString()}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
