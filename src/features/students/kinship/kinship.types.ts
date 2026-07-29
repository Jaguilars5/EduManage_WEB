export interface KinshipT {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
export type KinshipOrderingT = "name" | "-name";
export interface KinshipListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: KinshipOrderingT;
  filters?: { is_active?: boolean };
}
export type KinshipGetParamsT = number;
import type { PaginatedResult } from "@shared/types/api.response.types";
export interface KinshipServiceT {
  list(p?: KinshipListParamsT): Promise<PaginatedResult<KinshipT>>;
  get(id: KinshipGetParamsT): Promise<KinshipT>;
}
