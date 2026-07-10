export interface SpecialNeedsTypeT {
  id: number;
  code: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type SpecialNeedsTypeOrderingT = "name" | "-name";

export interface SpecialNeedsTypeListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: SpecialNeedsTypeOrderingT;
}

export type SpecialNeedsTypeGetParamsT = number;

import type { PaginatedResult } from "@shared/types/api.response.types";
export interface SpecialNeedsTypeServiceT {
  list(
    p?: SpecialNeedsTypeListParamsT,
  ): Promise<PaginatedResult<SpecialNeedsTypeT>>;
  get(id: SpecialNeedsTypeGetParamsT): Promise<SpecialNeedsTypeT>;
}
