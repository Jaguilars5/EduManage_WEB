export interface RepresentativeT {
  id: number;
  user: number | null;
  user_name: string;
  dni: string;
  names: string;
  last_names: string;
  email: string;
  phone: string;
  address: string;
  city: number | null;
  document_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
export type RepresentativeOrderingT =
  "names" | "-names" | "last_names" | "-last_names" | "dni" | "-dni";
export interface RepresentativeListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: RepresentativeOrderingT;
  filters?: Record<string, string | number | boolean>;
}
export interface RepresentativeCreateDataT {
  student?: number | null;
  kinship?: string;
  document_number?: string;
  dni?: string;
  names?: string;
  last_names?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: number | null;
  parish?: number | null;
  document_type?: number | null;
  user?: number | null;
}
export type RepresentativeCreateParamsT = RepresentativeCreateDataT;
export interface RepresentativeUpdateDataT {
  dni?: string;
  names?: string;
  last_names?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: number | null;
  parish?: number | null;
  document_type?: number | null;
  is_active?: boolean;
}
export interface RepresentativeUpdateParamsT {
  id: number;
  data: RepresentativeUpdateDataT;
}
export type RepresentativeGetParamsT = number;
import type { PaginatedResult } from "@shared/types/api.response.types";
import type {
  SoftDeleteParamsT,
  SoftDeleteResponseT,
} from "@shared/types/soft-delete.types";
export type RepresentativeDeleteParamsT = SoftDeleteParamsT;
export interface RepresentativeServiceT {
  list(
    p?: RepresentativeListParamsT,
  ): Promise<PaginatedResult<RepresentativeT>>;
  get(id: RepresentativeGetParamsT): Promise<RepresentativeT>;
  create(d: RepresentativeCreateDataT): Promise<RepresentativeT>;
  update(p: RepresentativeUpdateParamsT): Promise<RepresentativeT>;
  softDelete(params: RepresentativeDeleteParamsT): Promise<SoftDeleteResponseT>;
}
export interface RepresentativeFormValues {
  student: number | null;
  kinship: string;
  dni: string;
  names: string;
  last_names: string;
  email: string;
  phone: string;
  address: string;
  city: number | null;
  parish: number | null;
  document_type: number | null;
  is_active: boolean;
}
