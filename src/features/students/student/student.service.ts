import { apiClient, getApiErrorMessage } from "@shared/services/api.client";

import { STUDENT_ENDPOINTS } from "./student.constants";

import type {
  PaginatedData,
  PaginatedResult,
  ResponseApi,
} from "@shared/types/api.response.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

import type {
  AssignRepresentativeParamsT,
  StudentCreateDataT,
  StudentDeleteParamsT,
  StudentGetParamsT,
  StudentListParamsT,
  StudentServiceT,
  StudentT,
  StudentUpdateParamsT,
} from "./student.types";

class StudentService implements StudentServiceT {
  async list(p?: StudentListParamsT): Promise<PaginatedResult<StudentT>> {
    try {
      const qs = new URLSearchParams();
      if (p?.page) qs.set("page", String(p.page));
      if (p?.pageSize) qs.set("page_size", String(p.pageSize));
      if (p?.search) qs.set("search", p.search);
      if (p?.ordering) qs.set("ordering", p.ordering);
      if (p?.names) qs.set("names", p.names);
      if (p?.last_names) qs.set("last_names", p.last_names);
      if (p?.document_number) qs.set("document_number", p.document_number);
      if (p?.student_code) qs.set("student_code", p.student_code);
      if (p?.is_active !== undefined) qs.set("is_active", String(p.is_active));
      if (p?.city) qs.set("city", String(p.city));
      if (p?.parish) qs.set("parish", String(p.parish));
      if (p?.has_special_needs !== undefined)
        qs.set("has_special_needs", String(p.has_special_needs));
      if (p?.current_academic_year !== undefined)
        qs.set("current_academic_year", String(p.current_academic_year));
      const { data } = await apiClient.get<
        ResponseApi<PaginatedData<StudentT>>
      >(`${STUDENT_ENDPOINTS.LIST}?${qs.toString()}`);
      return { items: data.data.results, count: data.data.count };
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async get(id: StudentGetParamsT): Promise<StudentT> {
    try {
      const { data } = await apiClient.get<ResponseApi<StudentT>>(
        STUDENT_ENDPOINTS.DETAIL(id),
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async create(d: StudentCreateDataT): Promise<StudentT> {
    try {
      const { data } = await apiClient.post<ResponseApi<StudentT>>(
        STUDENT_ENDPOINTS.LIST,
        d,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async update(p: StudentUpdateParamsT): Promise<StudentT> {
    try {
      const { data } = await apiClient.patch<ResponseApi<StudentT>>(
        STUDENT_ENDPOINTS.DETAIL(p.id),
        p.data,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async softDelete(params: StudentDeleteParamsT): Promise<SoftDeleteResponseT> {
    try {
      const body = params.confirm ? { confirm: true } : undefined;
      const { data } = await apiClient.post<ResponseApi<SoftDeleteResponseT>>(
        STUDENT_ENDPOINTS.SOFT_DELETE(params.id),
        body,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async assignRepresentative(
    studentId: number,
    d: AssignRepresentativeParamsT,
  ): Promise<unknown> {
    try {
      const { data } = await apiClient.post(
        STUDENT_ENDPOINTS.ASSIGN_REPRESENTATIVE(studentId),
        d,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
}
export const studentService = new StudentService();
