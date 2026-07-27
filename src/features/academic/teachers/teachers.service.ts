import { apiClient, getApiErrorMessage } from "@shared/services/api.client";

import { TEACHERS_ENDPOINTS } from "./teachers.constants";

import type {
  PaginatedData,
  ResponseApi,
} from "@shared/types/api.response.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  TeacherCreateDataT,
  TeacherDeleteParamsT,
  TeacherGetParamsT,
  TeacherListParamsT,
  TeacherServiceT,
  TeacherT,
  TeacherUpdateParamsT,
} from "./teachers.types";

type RoleOptionResponseT = {
  id: number;
  name: string;
  code?: string | null;
};

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const getTeacherRoleId = async (): Promise<number> => {
  const { data } = await apiClient.get<
    ResponseApi<PaginatedData<RoleOptionResponseT> | RoleOptionResponseT[]>
  >(`${TEACHERS_ENDPOINTS.ROLES}?page_size=100`);
  const roles = Array.isArray(data.data) ? data.data : data.data.results;
  const teacherRoleCodes = new Set(["docente", "teacher"]);
  const teacherRoleNames = new Set(["docente", "teacher", "profesor"]);
  const teacherRole = roles.find(
    (role) =>
      (role.code ? teacherRoleCodes.has(normalizeText(role.code)) : false) ||
      teacherRoleNames.has(normalizeText(role.name)),
  );

  if (!teacherRole) {
    throw new Error(
      "No se encontro un rol de docente en el catalogo de roles",
    );
  }

  return teacherRole.id;
};

class TeacherService implements TeacherServiceT {
  async list(params?: TeacherListParamsT): Promise<TeacherT[]> {
    try {
      const searchQuery = params?.search
        ? `&search=${encodeURIComponent(params.search)}`
        : "";
      const orderingQuery = params?.ordering
        ? `&ordering=${encodeURIComponent(params.ordering)}`
        : "";
      const { data } = await apiClient.get<
        ResponseApi<PaginatedData<TeacherT> | TeacherT[]>
      >(
        `${TEACHERS_ENDPOINTS.LIST}?page_size=100${searchQuery}${orderingQuery}`,
      );
      if (Array.isArray(data.data)) {
        return data.data;
      }
      return data.data.results;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async get(params: TeacherGetParamsT): Promise<TeacherT> {
    try {
      const { data } = await apiClient.get<ResponseApi<TeacherT>>(
        TEACHERS_ENDPOINTS.GET(params.id),
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async create(data: TeacherCreateDataT): Promise<TeacherT> {
    try {
      const teacherRoleId = await getTeacherRoleId();
      const body: Record<string, unknown> = {
        document_number: data.document_number,
        names: data.names,
        last_names: data.last_names,
        email: data.email,
        password: data.document_number,
        role_id: teacherRoleId,
      };
      if (data.birth_date) body.birth_date = data.birth_date;
      if (data.phone) body.phone = data.phone;
      if (data.document_type !== undefined)
        body.document_type = data.document_type;
      if (data.parish !== undefined) body.parish = data.parish;
      const { data: response } = await apiClient.post<ResponseApi<TeacherT>>(
        TEACHERS_ENDPOINTS.CREATE,
        body,
      );
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async update(params: TeacherUpdateParamsT): Promise<TeacherT> {
    try {
      const { data } = await apiClient.patch<ResponseApi<TeacherT>>(
        TEACHERS_ENDPOINTS.UPDATE(params.id),
        params.data,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async softDelete(params: TeacherDeleteParamsT): Promise<SoftDeleteResponseT> {
    try {
      const body = params.confirm ? { confirm: true } : undefined;
      const { data } = await apiClient.post<ResponseApi<SoftDeleteResponseT>>(
        TEACHERS_ENDPOINTS.SOFT_DELETE(params.id),
        body,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async changePassword(id: number, newPassword: string): Promise<void> {
    try {
      await apiClient.post(TEACHERS_ENDPOINTS.CHANGE_PASSWORD(id), {
        new_password: newPassword,
      });
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
}

export const teacherService = new TeacherService();
