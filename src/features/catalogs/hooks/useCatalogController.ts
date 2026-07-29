import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { catalogService } from "../catalogs.service";
import {
  entityCreated,
  entityDeleted,
  entityUpdated,
  loadError,
  loadPending,
  loadSuccess,
  mutationError,
  selectCatalogBucket,
} from "../catalogs.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  CatalogCreateParamsT,
  CatalogEntityT,
  CatalogKeyT,
  CatalogListParamsT,
  CatalogUpdateParamsT,
} from "../catalogs.types";

export const useCatalogController = (key: CatalogKeyT) => {
  const dispatch = useAppDispatch();
  const bucket = useAppSelector(selectCatalogBucket(key));

  const loadItems = useCallback(
    async (params?: CatalogListParamsT) => {
      dispatch(loadPending(key));
      try {
        const result = await catalogService.list(
          key,
          params ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess({ key, items: result.items, count: result.count }));
      } catch (err) {
        dispatch(
          loadError({
            key,
            error:
              err instanceof Error ? err.message : "Error al cargar catálogo",
          }),
        );
      }
    },
    [dispatch, key],
  );

  const createItem = useCallback(
    async (params: CatalogCreateParamsT): Promise<CatalogEntityT> => {
      try {
        const created = await catalogService.create(params);
        dispatch(entityCreated({ key, item: created }));
        return created;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError({ key, error: rv.msg }));
        throw rv;
      }
    },
    [dispatch, key],
  );

  const updateItem = useCallback(
    async (params: CatalogUpdateParamsT): Promise<CatalogEntityT> => {
      try {
        const updated = await catalogService.update(params);
        dispatch(entityUpdated({ key, item: updated }));
        return updated;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError({ key, error: rv.msg }));
        throw rv;
      }
    },
    [dispatch, key],
  );

  const deleteItem = useCallback(
    async (id: number): Promise<SoftDeleteResponseT> => {
      try {
        const response = await catalogService.delete({ key, id });
        if (response.is_active === false) dispatch(entityDeleted({ key, id }));
        return response;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError({ key, error: rv.msg }));
        throw rv;
      }
    },
    [dispatch, key],
  );

  return {
    items: bucket.items,
    totalCount: bucket.totalCount,
    isLoading: bucket.status === "loading",
    error: bucket.error,
    loadItems,
    createItem,
    updateItem,
    deleteItem,
  };
};
