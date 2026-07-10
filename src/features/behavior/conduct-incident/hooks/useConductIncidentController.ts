import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { toRejectValue } from "@shared/utils/validationErrors";

import { conductIncidentService } from "../conduct-incident.service";
import {
  currentLoaded,
  entityCreated,
  entityUpdated,
  loadError,
  loadPending,
  loadSuccess,
  mutationError,
  selectCurrentConductIncident,
  selectError,
  selectItems,
  selectStatus,
  selectTotalCount,
} from "../conduct-incident.slice";

import type {
  ConductIncidentCreateParamsT,
  ConductIncidentGetParamsT,
  ConductIncidentListParamsT,
  ConductIncidentT,
  ConductIncidentUpdateParamsT,
} from "../conduct-incident.types";

export const useConductIncidentController = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectItems);
  const totalCount = useAppSelector(selectTotalCount);
  const currentConductIncident = useAppSelector(selectCurrentConductIncident);
  const status = useAppSelector(selectStatus);
  const error = useAppSelector(selectError);

  const loadItems = useCallback(
    async (params?: ConductIncidentListParamsT) => {
      dispatch(loadPending());
      try {
        const result = await conductIncidentService.list(
          params ?? { page: 1, pageSize: 100 },
        );
        dispatch(loadSuccess({ items: result.items, count: result.count }));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error ? err.message : "Error al cargar incidentes",
          ),
        );
      }
    },
    [dispatch],
  );

  const loadConductIncident = useCallback(
    async (params: ConductIncidentGetParamsT) => {
      try {
        const item = await conductIncidentService.get(params);
        dispatch(currentLoaded(item));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error ? err.message : "Error al cargar incidente",
          ),
        );
      }
    },
    [dispatch],
  );

  const createItem = useCallback(
    async (params: ConductIncidentCreateParamsT): Promise<ConductIncidentT> => {
      try {
        const created = await conductIncidentService.create(params);
        dispatch(entityCreated(created));
        return created;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  const updateItem = useCallback(
    async (params: ConductIncidentUpdateParamsT): Promise<ConductIncidentT> => {
      try {
        const updated = await conductIncidentService.update(params);
        dispatch(entityUpdated(updated));
        return updated;
      } catch (err) {
        const rv = toRejectValue(err);
        dispatch(mutationError(rv.msg));
        throw rv;
      }
    },
    [dispatch],
  );

  return {
    items,
    totalCount,
    currentConductIncident,
    isLoading: status === "loading",
    error,
    loadItems,
    loadConductIncident,
    createItem,
    updateItem,
  };
};

export type ConductIncidentControllerT = ReturnType<
  typeof useConductIncidentController
>;
