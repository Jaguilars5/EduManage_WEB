import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

export interface TeacherT {
  id: number;
  username: string;
  dni: string;
  names: string;
  last_names: string;
  email: string;
  birth_date?: string;
  phone?: string;
  city_id?: number | null;
  city_name?: string | null;
  parish_id?: number | null;
  parish_name?: string | null;
  document_type_id?: number | null;
  document_type_name?: string | null;
  role: string | null;
  role_id: number | null;
  is_active: boolean;
  created_at: string;
}

export type TeacherOrderingT =
  "username" | "-username" | "created_at" | "-created_at";

export interface TeacherListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  filters?: {
    is_active?: boolean;
  };
  ordering?: TeacherOrderingT;
}

export interface TeacherCreateDataT {
  document_number: string;
  names: string;
  last_names: string;
  email: string;
  birth_date?: string;
  phone?: string;
  document_type?: number;
  parish?: number;
}

export type TeacherCreateParamsT = TeacherCreateDataT;

export type TeacherUpdateDataT = Partial<{
  document_number: string;
  names: string;
  last_names: string;
  email: string;
  birth_date: string;
  phone: string;
  document_type: number;
  parish: number;
}>;

export interface TeacherUpdateParamsT {
  id: number;
  data: TeacherUpdateDataT;
}

export interface TeacherGetParamsT {
  id: number;
}

export interface TeacherDeleteParamsT {
  id: number;
  confirm?: boolean;
}

export interface TeacherServiceT {
  list(params?: TeacherListParamsT): Promise<TeacherT[]>;
  get(params: TeacherGetParamsT): Promise<TeacherT>;
  create(data: TeacherCreateDataT): Promise<TeacherT>;
  update(params: TeacherUpdateParamsT): Promise<TeacherT>;
  softDelete(params: TeacherDeleteParamsT): Promise<SoftDeleteResponseT>;
}

export interface TeacherCreateFormValues {
  document_number: string;
  names: string;
  last_names: string;
  email: string;
  birth_date: string;
  phone: string;
  document_type: number | null;
  parish: number | null;
}

export interface TeacherEditFormValues {
  document_number: string;
  names: string;
  last_names: string;
  email: string;
  birth_date: string;
  phone: string;
  document_type: number | null;
  parish: number | null;
}
