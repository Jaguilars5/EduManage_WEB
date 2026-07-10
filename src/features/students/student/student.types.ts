export interface PrimaryRepresentativeT {
  id: number;
  user_names: string;
  kinship: number;
  kinship_name: string;
}

export interface StudentT {
  id: number;
  user: number;
  student_code: string;
  special_needs_type: number | null;
  has_special_needs: boolean;
  full_name: string;
  age: number | null;
  is_active: boolean;
  created_at: string;
  primary_representative: PrimaryRepresentativeT | null;
  document_number?: string;
  names?: string;
  last_names?: string;
  birth_date?: string;
  email?: string;
  phone?: string;
  city_id?: number | null;
  city_name?: string | null;
  parish_id?: number | null;
  parish_name?: string | null;
  document_type_id?: number | null;
  document_type_name?: string | null;
  representatives?: PrimaryRepresentativeT[];
}
export type StudentOrderingT =
  | "user__person__last_names"
  | "-user__person__last_names"
  | "is_active"
  | "-is_active";

export interface StudentListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: StudentOrderingT;
  names?: string;
  last_names?: string;
  document_number?: string;
  student_code?: string;
  is_active?: boolean;
  city?: number;
  parish?: number;
  has_special_needs?: boolean;
  current_academic_year?: boolean;
}
export type StudentCreateDataT = {
  document_number: string;
  names: string;
  last_names: string;
  birth_date?: string;
  email?: string;
  phone?: string;
  parish?: number;
  document_type?: number;
  has_special_needs?: boolean;
  special_needs_type?: number;
};
export type StudentCreateParamsT = StudentCreateDataT;
export type StudentUpdateDataT = Partial<
  Pick<
    StudentT,
    "student_code" | "is_active" | "special_needs_type" | "has_special_needs"
  >
> & {
  parish?: number;
  document_number?: string;
  names?: string;
  last_names?: string;
  birth_date?: string;
  email?: string;
  phone?: string;
  document_type?: number;
};
export interface StudentUpdateParamsT {
  id: number;
  data: StudentUpdateDataT;
}
export type StudentGetParamsT = number;
import type { SoftDeleteParamsT } from "@shared/types/soft-delete.types";
export type StudentDeleteParamsT = SoftDeleteParamsT;
export interface AssignRepresentativeParamsT {
  user_id?: number;
  document_number?: string;
  names?: string;
  last_names?: string;
  email?: string;
  phone?: string;
  birth_date?: string;
  document_type?: number | null;
  parish?: number | null;
  kinship?: string;
}

import type { PaginatedResult } from "@shared/types/api.response.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

export interface StudentServiceT {
  list(p?: StudentListParamsT): Promise<PaginatedResult<StudentT>>;
  get(id: StudentGetParamsT): Promise<StudentT>;
  create(d: StudentCreateDataT): Promise<StudentT>;
  update(p: StudentUpdateParamsT): Promise<StudentT>;
  softDelete(params: StudentDeleteParamsT): Promise<SoftDeleteResponseT>;
  assignRepresentative(
    studentId: number,
    data: AssignRepresentativeParamsT,
  ): Promise<unknown>;
}
export interface StudentFormValues {
  document_number: string;
  names: string;
  last_names: string;
  birth_date: string;
  email: string;
  phone: string;
  parish: number | null;
  document_type: number | null;
  student_code: string;
  is_active: boolean;
  special_needs_type: number | null;
  has_special_needs: boolean;
}
