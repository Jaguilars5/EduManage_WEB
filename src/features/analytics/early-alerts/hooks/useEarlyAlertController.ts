import { useCallback, useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { earlyAlertService } from "../early-alerts.service";
import {
    entityDeleted, entityUpdated, loadError, loadPending, loadSuccess, mutationError, selectError,
    selectItems, selectRefreshVersion, selectStatus
} from "../early-alerts.slice";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

import type {
  EarlyAlertDeleteParamsT,
  EarlyAlertListParamsT,
  EarlyAlertT,
} from "../early-alerts.types";

export const useEarlyAlertController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectItems);
  const status = useAppSelector(selectStatus);
  const error = useAppSelector(selectError);
  const refreshVersion = useAppSelector(selectRefreshVersion);

  const loadItems = useCallback(
    async (params?: EarlyAlertListParamsT) => {
      dispatch(loadPending());
      try {
        const items = await earlyAlertService.list(
          params ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess(items));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error
              ? err.message
              : "Error al cargar alertas tempranas",
          ),
        );
      }
    },
    [dispatch],
  );

  useEffect(() => {
    if (refreshVersion > 0) {
      loadItems();
    }
  }, [refreshVersion, loadItems]);

  const remove = useCallback(
    async (params: EarlyAlertDeleteParamsT): Promise<SoftDeleteResponseT> => {
      try {
        const response = await earlyAlertService.softDelete(params);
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

  const markAttended = useCallback(
    async (id: number, response_actions: string): Promise<EarlyAlertT> => {
      try {
        const updated = await earlyAlertService.markAttended({
          id,
          response_actions,
        });
        dispatch(entityUpdated(updated));
        return updated;
      } catch (err) {
        dispatch(
          mutationError(
            err instanceof Error
              ? err.message
              : "Error al marcar como atendida",
          ),
        );
        throw err;
      }
    },
    [dispatch],
  );

  return {
    items,
    isLoading: status === "loading",
    error,
    loadItems,
    remove,
    markAttended,
  };
};

export type EarlyAlertControllerT = ReturnType<typeof useEarlyAlertController>;
