import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { enrollmentService } from "../enrollments.service";
import {
  entityCreated,
  entityDeleted,
  entityUpdated,
  loadError,
  loadPending,
  loadSuccess,
  mutationError,
  selectEnrollments,
  selectEnrollmentsError,
  selectEnrollmentsStatus,
  selectEnrollmentsTotalCount,
} from "../enrollments.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type {
  EnrollmentCreateParamsT,
  EnrollmentDeleteParamsT,
  EnrollmentListParamsT,
  EnrollmentT,
  EnrollmentUpdateParamsT,
} from "../enrollments.types";

export const useEnrollmentsController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectEnrollments);
  const status = useAppSelector(selectEnrollmentsStatus);
  const error = useAppSelector(selectEnrollmentsError);
  const totalCount = useAppSelector(selectEnrollmentsTotalCount);

  const load = useCallback(
    async (p?: EnrollmentListParamsT) => {
      dispatch(loadPending());
      try {
        const result = await enrollmentService.list(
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
    async (d: EnrollmentCreateParamsT): Promise<EnrollmentT> => {
      try {
        const c = await enrollmentService.create(d);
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
    async (p: EnrollmentUpdateParamsT): Promise<EnrollmentT> => {
      try {
        const u = await enrollmentService.update(p);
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
    async (params: EnrollmentDeleteParamsT): Promise<SoftDeleteResponseT> => {
      try {
        const response = await enrollmentService.softDelete(params);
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
    enrollments: items,
    totalCount,
    isLoading: status === "loading",
    error,
    loadEnrollments: load,
    createEnrollment: create,
    updateEnrollment: update,
    deleteEnrollment: remove,
  };
};

export type EnrollmentsControllerT = ReturnType<typeof useEnrollmentsController>;
