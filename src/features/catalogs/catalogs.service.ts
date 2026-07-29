import { apiClient, getApiErrorMessage } from "@shared/services/api.client";

import { CATALOG_CONFIGS } from "./catalogs.constants";

import type {
  PaginatedData,
  PaginatedResult,
  ResponseApi,
} from "@shared/types/api.response.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  CatalogCreateParamsT,
  CatalogEntityT,
  CatalogFormValuesT,
  CatalogKeyT,
  CatalogListParamsT,
  CatalogServiceT,
  CatalogUpdateParamsT,
} from "./catalogs.types";

const buildQuery = (params?: CatalogListParamsT) => {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(params?.page ?? 1));
  searchParams.set("page_size", String(params?.pageSize ?? 100));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.ordering) searchParams.set("ordering", params.ordering);
  if (typeof params?.isActive === "boolean") {
    searchParams.set("is_active", String(params.isActive));
  }
  if (params?.city) searchParams.set("city", String(params.city));
  return searchParams.toString();
};

const normalizePayload = (data: Partial<CatalogFormValuesT>) => ({
  ...data,
  city: data.city ? Number(data.city) : undefined,
});

class CatalogService implements CatalogServiceT {
  async list(
    key: CatalogKeyT,
    params?: CatalogListParamsT,
  ): Promise<PaginatedResult<CatalogEntityT>> {
    try {
      const query = buildQuery(params);
      const { data } = await apiClient.get<
        ResponseApi<PaginatedData<CatalogEntityT>>
      >(`${CATALOG_CONFIGS[key].endpoint}?${query}`);
      return { items: data.data.results, count: data.data.count };
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async get(key: CatalogKeyT, id: number): Promise<CatalogEntityT> {
    try {
      const { data } = await apiClient.get<ResponseApi<CatalogEntityT>>(
        `${CATALOG_CONFIGS[key].endpoint}${id}/`,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async create(params: CatalogCreateParamsT): Promise<CatalogEntityT> {
    try {
      const { data } = await apiClient.post<ResponseApi<CatalogEntityT>>(
        CATALOG_CONFIGS[params.key].endpoint,
        normalizePayload(params.data),
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async update(params: CatalogUpdateParamsT): Promise<CatalogEntityT> {
    try {
      const { data } = await apiClient.patch<ResponseApi<CatalogEntityT>>(
        `${CATALOG_CONFIGS[params.key].endpoint}${params.id}/`,
        normalizePayload(params.data),
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async delete(params: {
    key: CatalogKeyT;
    id: number;
  }): Promise<SoftDeleteResponseT> {
    try {
      const { data } = await apiClient.delete<ResponseApi<SoftDeleteResponseT>>(
        `${CATALOG_CONFIGS[params.key].endpoint}${params.id}/`,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
}

export const catalogService = new CatalogService();
