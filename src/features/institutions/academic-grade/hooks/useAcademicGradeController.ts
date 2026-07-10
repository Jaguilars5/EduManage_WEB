import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { academicGradeService } from "../academic-grade.service";
import {
    entityCreated, entityDeleted, entityUpdated, loadError, loadPending, loadSuccess, mutationError,
    selectAcademicGradeError, selectAcademicGrades, selectAcademicGradesStatus
} from "../academic-grade.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  AcademicGradeListParamsT,
  AcademicGradeCreateParamsT,
  AcademicGradeT,
  AcademicGradeUpdateParamsT,
  AcademicGradeDeleteParamsT,
} from "../academic-grade.types";

export const useAcademicGradeController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectAcademicGrades);
  const status = useAppSelector(selectAcademicGradesStatus);
  const error = useAppSelector(selectAcademicGradeError);

  const load = useCallback(
    async (params?: AcademicGradeListParamsT) => {
      dispatch(loadPending());
      try {
        const items = await academicGradeService.list(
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
    async (params: AcademicGradeCreateParamsT): Promise<AcademicGradeT> => {
      try {
        const newAcademicGrade = await academicGradeService.create(params);
        dispatch(entityCreated(newAcademicGrade));
        return newAcademicGrade;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const update = useCallback(
    async (params: AcademicGradeUpdateParamsT): Promise<AcademicGradeT> => {
      try {
        const updatedAcademicGrade = await academicGradeService.update(params);
        dispatch(entityUpdated(updatedAcademicGrade));
        return updatedAcademicGrade;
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
      params: AcademicGradeDeleteParamsT,
    ): Promise<SoftDeleteResponseT> => {
      try {
        const response = await academicGradeService.softDelete(params);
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
    academicGrades: items,
    isLoading: status === "loading",
    error,
    loadAcademicGrades: load,
    createAcademicGrade: create,
    updateAcademicGrade: update,
    deleteAcademicGrade: disable,
  };
};
