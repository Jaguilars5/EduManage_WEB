import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { academicSubLevelService } from "../academic-sublevel.service";
import {
    entityCreated, entityDeleted, entityUpdated, loadError, loadPending, loadSuccess, mutationError,
    selectAcademicSubLevelError, selectAcademicSubLevels, selectAcademicSubLevelsStatus
} from "../academic-sublevel.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  AcademicSubLevelListParamsT,
  AcademicSubLevelCreateParamsT,
  AcademicSubLevelT,
  AcademicSubLevelUpdateParamsT,
  AcademicSubLevelDeleteParamsT,
} from "../academic-sublevel.types";

export const useAcademicSubLevelController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectAcademicSubLevels);
  const status = useAppSelector(selectAcademicSubLevelsStatus);
  const error = useAppSelector(selectAcademicSubLevelError);

  const load = useCallback(
    async (params?: AcademicSubLevelListParamsT) => {
      dispatch(loadPending());
      try {
        const items = await academicSubLevelService.list(
          params ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess(items));
      } catch (err) {
        dispatch(loadError(err instanceof Error ? err.message : "Error"));
      }
    },
    [dispatch],
  );

  const create = useCallback(
    async (
      params: AcademicSubLevelCreateParamsT,
    ): Promise<AcademicSubLevelT> => {
      try {
        const newItem = await academicSubLevelService.create(params);
        dispatch(entityCreated(newItem));
        return newItem;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const update = useCallback(
    async (
      params: AcademicSubLevelUpdateParamsT,
    ): Promise<AcademicSubLevelT> => {
      try {
        const updatedItem = await academicSubLevelService.update(params);
        dispatch(entityUpdated(updatedItem));
        return updatedItem;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const disable = useCallback(
    async (
      params: AcademicSubLevelDeleteParamsT,
    ): Promise<SoftDeleteResponseT> => {
      try {
        const response = await academicSubLevelService.softDelete(params);
        // Only dispatch entityDeleted when actually deactivated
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
    academicSubLevels: items,
    isLoading: status === "loading",
    error,
    loadAcademicSubLevels: load,
    createAcademicSubLevel: create,
    updateAcademicSubLevel: update,
    deleteAcademicSubLevel: disable,
  };
};
