import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";

import { analyticsService } from "../analytics.service";
import {
    directorDashboardLoaded, loadError, loadPending, selectAnalyticsError, selectAnalyticsStatus,
    selectDirectorDashboard, selectTeacherDashboard, teacherDashboardLoaded
} from "../analytics.slice";

import type {
  DirectorDashboardParamsT,
  TeacherDashboardParamsT,
} from "../analytics.types";

export const useDirectorDashboard = () => {
  const dispatch = useAppDispatch();
  const directorDashboard = useAppSelector(selectDirectorDashboard);
  const status = useAppSelector(selectAnalyticsStatus);
  const error = useAppSelector(selectAnalyticsError);

  const loadDirectorDashboard = useCallback(
    async (params: DirectorDashboardParamsT) => {
      dispatch(loadPending());
      try {
        const data = await analyticsService.getDirectorDashboard(params);
        dispatch(directorDashboardLoaded(data));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error ? err.message : "Error al cargar dashboard",
          ),
        );
      }
    },
    [dispatch],
  );

  return {
    directorDashboard,
    isLoading: status === "loading",
    error,
    loadDirectorDashboard,
  };
};

export const useTeacherDashboard = () => {
  const dispatch = useAppDispatch();
  const teacherDashboard = useAppSelector(selectTeacherDashboard);
  const status = useAppSelector(selectAnalyticsStatus);
  const error = useAppSelector(selectAnalyticsError);

  const loadTeacherDashboard = useCallback(
    async (params: TeacherDashboardParamsT) => {
      dispatch(loadPending());
      try {
        const data = await analyticsService.getTeacherDashboard(params);
        dispatch(teacherDashboardLoaded(data));
      } catch (err) {
        dispatch(
          loadError(
            err instanceof Error
              ? err.message
              : "Error al cargar dashboard del docente",
          ),
        );
      }
    },
    [dispatch],
  );

  return {
    teacherDashboard,
    isLoading: status === "loading",
    error,
    loadTeacherDashboard,
  };
};
