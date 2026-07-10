import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { teacherService } from "../teachers.service";
import {
    entityCreated, entityDeleted, entityUpdated, loadError, loadPending, loadSuccess, mutationError,
    selectTeachers, selectTeachersError, selectTeachersStatus
} from "../teachers.slice";

import type {
  TeacherCreateParamsT,
  TeacherDeleteParamsT,
  TeacherListParamsT,
  TeacherT,
  TeacherUpdateParamsT,
} from "../teachers.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

export const useTeachersController = () => {
  const dispatch = useAppDispatch();
  const teachers = useAppSelector(selectTeachers);
  const status = useAppSelector(selectTeachersStatus);
  const error = useAppSelector(selectTeachersError);

  const loadTeachers = useCallback(
    async (params?: TeacherListParamsT) => {
      dispatch(loadPending());
      try {
        const items = await teacherService.list(
          params ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess(items));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error ? err.message : "Error al cargar docentes",
          ),
        );
      }
    },
    [dispatch],
  );

  const createTeacher = useCallback(
    async (data: TeacherCreateParamsT): Promise<TeacherT> => {
      try {
        const created = await teacherService.create(data);
        dispatch(entityCreated(created));
        return created;
      } catch (err) {
        const rejectValue = toRejectValue(err);
        dispatch(mutationError(rejectValue.msg));
        throw rejectValue;
      }
    },
    [dispatch],
  );

  const updateTeacher = useCallback(
    async (params: TeacherUpdateParamsT): Promise<TeacherT> => {
      try {
        const updated = await teacherService.update(params);
        dispatch(entityUpdated(updated));
        return updated;
      } catch (err) {
        const rejectValue = toRejectValue(err);
        dispatch(mutationError(rejectValue.msg));
        throw rejectValue;
      }
    },
    [dispatch],
  );

  const deleteTeacher = useCallback(
    async (params: TeacherDeleteParamsT): Promise<SoftDeleteResponseT> => {
      try {
        const response = await teacherService.softDelete(params);
        if (response.is_active === false) {
          dispatch(entityDeleted(response.id));
        }
        return response;
      } catch (err) {
        const rejectValue = toRejectValue(err);
        dispatch(mutationError(rejectValue.msg));
        throw rejectValue;
      }
    },
    [dispatch],
  );

  const changePassword = useCallback(
    async (id: number, newPassword: string): Promise<void> => {
      try {
        await teacherService.changePassword(id, newPassword);
      } catch (err) {
        dispatch(
          mutationError(
            err instanceof Error ? err.message : "Error al cambiar contraseña",
          ),
        );
        throw err;
      }
    },
    [dispatch],
  );

  return {
    teachers,
    isLoading: status === "loading",
    error,
    loadTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher,
    changePassword,
  };
};

export type TeachersControllerT = ReturnType<typeof useTeachersController>;
