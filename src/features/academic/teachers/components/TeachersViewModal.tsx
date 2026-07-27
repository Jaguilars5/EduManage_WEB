import {
  Building2,
  Calendar,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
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

const emptyValue = "—";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-3xl animate-slide-up rounded-xl bg-surface shadow-xl">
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

        <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
          {state.loading && (
            <p className="text-sm text-text-secondary">Cargando...</p>
          )}
          {state.error && <p className="text-sm text-danger">{state.error}</p>}

          {state.teacher && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Datos Personales
                </p>
                <DetailRow
                  icon={<FileText className="size-4" />}
                  label="Nombres"
                  value={`${state.teacher.names} ${state.teacher.last_names}`}
                />
                <DetailRow
                  icon={<Hash className="size-4" />}
                  label="Documento"
                  value={state.teacher.dni}
                />
                <DetailRow
                  icon={<FileText className="size-4" />}
                  label="Tipo de Documento"
                  value={state.teacher.document_type_name ?? emptyValue}
                />
                <DetailRow
                  icon={<Calendar className="size-4" />}
                  label="Fecha de Nacimiento"
                  value={state.teacher.birth_date ?? emptyValue}
                />
                <DetailRow
                  icon={<Phone className="size-4" />}
                  label="Telefono"
                  value={state.teacher.phone || emptyValue}
                />
              </div>

              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Cuenta y Ubicacion
                </p>
                <DetailRow
                  icon={<User className="size-4" />}
                  label="Usuario"
                  value={state.teacher.username}
                />
                <DetailRow
                  icon={<Mail className="size-4" />}
                  label="Email"
                  value={state.teacher.email}
                />
                <DetailRow
                  icon={<Building2 className="size-4" />}
                  label="Ciudad"
                  value={state.teacher.city_name ?? emptyValue}
                />
                <DetailRow
                  icon={<MapPin className="size-4" />}
                  label="Parroquia"
                  value={state.teacher.parish_name ?? emptyValue}
                />
                <DetailRow
                  icon={<ShieldCheck className="size-4" />}
                  label="Rol"
                  value={state.teacher.role ?? emptyValue}
                />
                <DetailRow
                  icon={<ShieldCheck className="size-4" />}
                  label="Estado"
                  value={state.teacher.is_active ? "Activo" : "Inactivo"}
                />
                <DetailRow
                  icon={<Calendar className="size-4" />}
                  label="Creado"
                  value={new Date(state.teacher.created_at).toLocaleDateString()}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
