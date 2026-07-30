import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";

import { analyticsService } from "../../analytics.service";
import {
  calculationFailed,
  calculationFinished,
  calculationNoStudents,
  calculationStarted,
  clearRiskScoreError,
  resetCalculationStatus,
  riskScoreDetailLoaded,
  riskScoresLoaded,
  riskScoresLoadError,
  riskScoresLoadPending,
  riskScoreSnapshotLoaded,
  selectCalcStatus,
  selectCalcTaskId,
  selectRiskScores,
  selectRiskScoresError,
  selectRiskScoresStatus,
  selectRiskScoresTotalCount,
  selectSelectedRiskScore,
  selectSelectedSnapshot,
} from "../risk-scores.slice";

import type {
  FeatureSnapshotListParamsT,
  RecalculatePeriodParamsT,
  RiskScoreListParamsT,
} from "../../analytics.types";

export const useRiskScoreController = () => {
  const dispatch = useAppDispatch();
  const scores = useAppSelector(selectRiskScores);
  const totalCount = useAppSelector(selectRiskScoresTotalCount);
  const selectedScore = useAppSelector(selectSelectedRiskScore);
  const selectedSnapshot = useAppSelector(selectSelectedSnapshot);
  const status = useAppSelector(selectRiskScoresStatus);
  const error = useAppSelector(selectRiskScoresError);
  const calcTaskId = useAppSelector(selectCalcTaskId);
  const calcStatus = useAppSelector(selectCalcStatus);

  const loadScores = useCallback(
    async (params?: RiskScoreListParamsT) => {
      dispatch(riskScoresLoadPending());
      try {
        const data = await analyticsService.listRiskScores(params);
        dispatch(riskScoresLoaded(data));
      } catch (err) {
        dispatch(
          riskScoresLoadError(
            err instanceof Error ? err.message : "Error al cargar puntajes",
          ),
        );
      }
    },
    [dispatch],
  );

  const loadScoresForEnrollments = useCallback(
    async (
      params: RiskScoreListParamsT | undefined,
      enrollmentIds: number[],
    ) => {
      dispatch(riskScoresLoadPending());
      try {
        if (enrollmentIds.length === 0) {
          dispatch(riskScoresLoaded({ results: [], count: 0 }));
          return;
        }

        const page = params?.page ?? 1;
        const pageSize = params?.pageSize ?? 10;
        const data = await Promise.all(
          enrollmentIds.map((enrollment) =>
            analyticsService.listRiskScores({
              ...params,
              enrollment,
              page: 1,
              pageSize: 100,
            }),
          ),
        );
        const merged = data
          .flatMap((item) => item.results)
          .sort(
            (a, b) =>
              new Date(b.calculated_at).getTime() -
              new Date(a.calculated_at).getTime(),
          );
        const start = (page - 1) * pageSize;
        dispatch(
          riskScoresLoaded({
            results: merged.slice(start, start + pageSize),
            count: merged.length,
          }),
        );
      } catch (err) {
        dispatch(
          riskScoresLoadError(
            err instanceof Error ? err.message : "Error al cargar puntajes",
          ),
        );
      }
    },
    [dispatch],
  );

  const loadDetail = useCallback(
    async (id: number) => {
      dispatch(riskScoresLoadPending());
      try {
        const data = await analyticsService.getRiskScore(id);
        dispatch(riskScoreDetailLoaded(data));
      } catch (err) {
        dispatch(
          riskScoresLoadError(
            err instanceof Error ? err.message : "Error al cargar detalle",
          ),
        );
      }
    },
    [dispatch],
  );

  const loadSnapshot = useCallback(
    async (params: FeatureSnapshotListParamsT) => {
      try {
        const snapshots = await analyticsService.listFeatureSnapshots(params);
        dispatch(
          riskScoreSnapshotLoaded(snapshots.length > 0 ? snapshots[0] : null),
        );
      } catch (err) {
        dispatch(
          riskScoresLoadError(
            err instanceof Error ? err.message : "Error al cargar snapshot",
          ),
        );
      }
    },
    [dispatch],
  );

  const recalculate = useCallback(
    async (params: RecalculatePeriodParamsT) => {
      dispatch(calculationStarted());
      try {
        const result = await analyticsService.recalculatePeriod(params);
        if (result.status === "NO_STUDENTS") {
          dispatch(calculationNoStudents());
        } else {
          dispatch(calculationFinished({ taskId: result.task_id }));
        }
      } catch (err) {
        dispatch(
          calculationFailed(
            err instanceof Error ? err.message : "Error al recalcular",
          ),
        );
      }
    },
    [dispatch],
  );

  const resetCalc = useCallback(
    () => dispatch(resetCalculationStatus()),
    [dispatch],
  );

  const clearError = useCallback(
    () => dispatch(clearRiskScoreError()),
    [dispatch],
  );

  return {
    scores,
    totalCount,
    selectedScore,
    selectedSnapshot,
    isLoading: status === "loading",
    error,
    calcTaskId,
    calcStatus,
    loadScores,
    loadScoresForEnrollments,
    loadDetail,
    loadSnapshot,
    recalculate,
    resetCalc,
    clearError,
  };
};
