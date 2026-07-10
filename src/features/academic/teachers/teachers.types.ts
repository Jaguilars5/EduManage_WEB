import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

export interface TeacherT {
  id: number;
  username: string;
  dni: string;
  names: string;
  last_names: string;
  email: string;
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
  ordering?: TeacherOrderingT;
}

export interface TeacherCreateDataT {
  document_number: string;
  names: string;
  last_names: string;
  email: string;
  password: string;
  role_id: number;
  birth_date?: string;
  phone?: string;
  document_type?: number;
  parish?: number;
}

export type TeacherCreateParamsT = TeacherCreateDataT;

export type TeacherUpdateDataT = Partial<{
  email: string;
  role_id: number;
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
  password: string;
  role_id: number;
  birth_date: string;
  phone: string;
  document_type: number | null;
  parish: number | null;
}

export interface TeacherEditFormValues {
  email: string;
  role_id: number;
}
