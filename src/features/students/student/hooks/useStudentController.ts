import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { studentService } from "../student.service";
import {
  entityCreated,
  entityDeleted,
  entityUpdated,
  loadError,
  loadPending,
  loadSuccess,
  mutationError,
  selectStudents,
  selectStudentsError,
  selectStudentsStatus,
  selectStudentsTotalCount,
} from "../student.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  StudentCreateParamsT,
  StudentDeleteParamsT,
  StudentListParamsT,
  StudentT,
  StudentUpdateParamsT,
} from "../student.types";

export const useStudentController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectStudents);
  const status = useAppSelector(selectStudentsStatus);
  const error = useAppSelector(selectStudentsError);
  const totalCount = useAppSelector(selectStudentsTotalCount);

  const load = useCallback(
    async (p?: StudentListParamsT) => {
      dispatch(loadPending());
      try {
        const result = await studentService.list(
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
    async (d: StudentCreateParamsT): Promise<StudentT> => {
      try {
        const c = await studentService.create(d);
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
    async (p: StudentUpdateParamsT): Promise<StudentT> => {
      try {
        const u = await studentService.update(p);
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
    async (params: StudentDeleteParamsT): Promise<SoftDeleteResponseT> => {
      try {
        const response = await studentService.softDelete(params);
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
    students: items,
    totalCount,
    isLoading: status === "loading",
    error,
    loadStudents: load,
    createStudent: create,
    updateStudent: update,
    deleteStudent: remove,
  };
};

export type StudentControllerT = ReturnType<typeof useStudentController>;
