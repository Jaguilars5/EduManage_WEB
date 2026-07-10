import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { representativeService } from "../representative.service";
import {
  entityCreated,
  entityDeleted,
  entityUpdated,
  loadError,
  loadPending,
  loadSuccess,
  mutationError,
  selectRepresentatives,
  selectRepresentativesError,
  selectRepresentativesStatus,
  selectRepresentativesTotalCount,
} from "../representative.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  RepresentativeCreateParamsT,
  RepresentativeDeleteParamsT,
  RepresentativeListParamsT,
  RepresentativeT,
  RepresentativeUpdateParamsT,
} from "../representative.types";

export const useRepresentativesController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectRepresentatives);
  const status = useAppSelector(selectRepresentativesStatus);
  const error = useAppSelector(selectRepresentativesError);
  const totalCount = useAppSelector(selectRepresentativesTotalCount);

  const load = useCallback(
    async (p?: RepresentativeListParamsT) => {
      dispatch(loadPending());
      try {
        const result = await representativeService.list(
          p ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess({ items: result.items, count: result.count }));
      } catch (err) {
        dispatch(loadError(err instanceof Error ? err.message : "Error"));
      }
    },
    [dispatch],
  );

  const create = useCallback(
    async (d: RepresentativeCreateParamsT): Promise<RepresentativeT> => {
      try {
        const c = await representativeService.create(d);
        dispatch(entityCreated(c));
        return c;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const update = useCallback(
    async (p: RepresentativeUpdateParamsT): Promise<RepresentativeT> => {
      try {
        const u = await representativeService.update(p);
        dispatch(entityUpdated(u));
        return u;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const remove = useCallback(
    async (
      params: RepresentativeDeleteParamsT,
    ): Promise<SoftDeleteResponseT> => {
      try {
        const response = await representativeService.softDelete(params);
        if (response.is_active === false) {
          dispatch(entityDeleted(response.id));
        }
        return response;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  return {
    representatives: items,
    totalCount,
    isLoading: status === "loading",
    error,
    loadRepresentatives: load,
    createRepresentative: create,
    updateRepresentative: update,
    deleteRepresentative: remove,
  };
};

export type RepresentativesControllerT = ReturnType<
  typeof useRepresentativesController
>;
