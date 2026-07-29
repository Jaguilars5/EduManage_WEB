import type { PaginatedResult } from "@shared/types/api.response.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

export type CatalogKeyT =
  | "cities"
  | "parishes"
  | "documentTypes"
  | "specialNeedsTypes";

export type CatalogOrderingT = "name" | "-name" | "code" | "-code";

export interface CatalogEntityT {
  id: number;
  code: string;
  name: string;
  description?: string;
  parish_type?: "URBANA" | "RURAL";
  city?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CatalogFormValuesT {
  code: string;
  name: string;
  description: string;
  parish_type: string;
  city: string;
  is_active: boolean;
}

export interface CatalogListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: CatalogOrderingT;
  isActive?: boolean;
  city?: number;
}

export interface CatalogUpdateParamsT {
  key: CatalogKeyT;
  id: number;
  data: Partial<CatalogFormValuesT>;
}

export interface CatalogCreateParamsT {
  key: CatalogKeyT;
  data: Partial<CatalogFormValuesT>;
}

export interface CatalogDeleteParamsT {
  key: CatalogKeyT;
  id: number;
}

export interface CatalogServiceT {
  list(
    key: CatalogKeyT,
    params?: CatalogListParamsT,
  ): Promise<PaginatedResult<CatalogEntityT>>;
  get(key: CatalogKeyT, id: number): Promise<CatalogEntityT>;
  create(params: CatalogCreateParamsT): Promise<CatalogEntityT>;
  update(params: CatalogUpdateParamsT): Promise<CatalogEntityT>;
  delete(params: CatalogDeleteParamsT): Promise<SoftDeleteResponseT>;
}
