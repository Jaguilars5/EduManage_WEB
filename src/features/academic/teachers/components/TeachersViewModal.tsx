import { useEffect, useReducer } from "react";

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
    case "loading": return { loading: true, teacher: null, error: null };
    case "success": return { loading: false, teacher: action.teacher, error: null };
    case "error": return { loading: false, teacher: null, error: action.msg };
    case "close": return { loading: false, teacher: null, error: null };
  }
};

export const TeachersViewModal = ({ isOpen, entityId, onClose }: Props) => {
  const [state, dispatch] = useReducer(reducer, { loading: false, teacher: null, error: null });

  useEffect(() => {
    if (!isOpen || !entityId) { dispatch({ type: "close" }); return; }
    dispatch({ type: "loading" });
    apiClient
      .get(TEACHERS_ENDPOINTS.GET(entityId))
      .then(({ data }) => dispatch({ type: "success", teacher: data.data }))
      .catch(() => dispatch({ type: "error", msg: "Error al cargar el docente" }));
  }, [isOpen, entityId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Detalle del Docente</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-3 p-5">
          {state.loading && <p className="text-sm text-slate-500">Cargando...</p>}
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state.teacher && (
            <div className="space-y-3">
              <DetailRow label="Usuario" value={state.teacher.username} />
              <DetailRow label="Nombres" value={`${state.teacher.names} ${state.teacher.last_names}`} />
              <DetailRow label="Documento" value={state.teacher.dni} />
              <DetailRow label="Email" value={state.teacher.email} />
              <DetailRow label="Rol" value={state.teacher.role ?? "—"} />
              <DetailRow
                label="Estado"
                value={state.teacher.is_active ? "Activo" : "Inactivo"}
              />
              <DetailRow label="Creado" value={new Date(state.teacher.created_at).toLocaleDateString()} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between">
    <span className="text-sm font-medium text-slate-500">{label}</span>
    <span className="text-sm text-slate-900">{value}</span>
  </div>
);
