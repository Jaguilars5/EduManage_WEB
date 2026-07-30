import { AlertTriangle, BarChart3, RefreshCcw, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAcademicPeriodController } from "@features/academic/academic-period";
import { UserRoleEnum } from "@features/auth/auth.constants";
import {
  selectAuthUser,
  selectUserPermissions,
} from "@features/auth/auth.slice";
import { representativeSelfService } from "@features/representative/representative.service";
import { studentApiService } from "@features/student/student.service";
import { toast } from "@shared/components/toastUtils";
import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { RiskScoreTable } from "./components/RiskScoreTable";
import { useRiskScoreController } from "./hooks/useRiskScoreController";
import { addCompletedTaskId } from "./risk-scores.slice";
import { ANALYTICS_RISK_PERMISSIONS } from "../analytics.constants";
import { RISK_TYPE_LABELS } from "../analytics.utils";

import type { RiskTypeT } from "../analytics.types";

const SOCKET_FALLBACK_TIMEOUT_MS = 30_000;

export default function RiskScoreListPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const permissions = useAppSelector(selectUserPermissions);
  const { academicPeriods, loadAcademicPeriods } =
    useAcademicPeriodController();
  const {
    scores,
    totalCount,
    calcStatus,
    calcTaskId,
    error,
    loadScores,
    loadScoresForEnrollments,
    recalculate,
    resetCalc,
    isLoading,
  } = useRiskScoreController();

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedRiskType, setSelectedRiskType] =
    useState<RiskTypeT>("general");
  const [studentEnrollmentId, setStudentEnrollmentId] = useState<number | null>(
    null,
  );
  const [studentEnrollmentError, setStudentEnrollmentError] = useState<
    string | null
  >(null);
  const [representativeEnrollmentIds, setRepresentativeEnrollmentIds] =
    useState<number[]>([]);
  const [representativeEnrollmentLoading, setRepresentativeEnrollmentLoading] =
    useState(false);
  const [representativeEnrollmentError, setRepresentativeEnrollmentError] =
    useState<string | null>(null);
  const notifiedRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isStudent = user?.role === UserRoleEnum.STUDENT;
  const isRepresentative = user?.role === UserRoleEnum.REPRESENTATIVE;

  const activePeriod = useMemo(() => {
    if (academicPeriods.length === 0) return null;
    const now = new Date();
    return (
      academicPeriods.find(
        (p) => p.is_active && new Date(p.start_date) <= now,
      ) ??
      academicPeriods[0] ??
      null
    );
  }, [academicPeriods]);

  const activePeriodId = activePeriod?.id ?? null;
  const canRecalculate = hasPermission(
    permissions,
    ANALYTICS_RISK_PERMISSIONS.CREATE_STUDENT_RISK_FACTOR,
  );

  useEffect(() => {
    loadAcademicPeriods({ page: 1, pageSize: 100 });
  }, [loadAcademicPeriods]);

  useEffect(() => {
    if (!isStudent) {
      setStudentEnrollmentId(null);
      setStudentEnrollmentError(null);
      return;
    }

    if (!user?.student_id) {
      setStudentEnrollmentError("No se encontro un estudiante asociado.");
      return;
    }

    let cancelled = false;
    setStudentEnrollmentError(null);
    studentApiService
      .getActiveEnrollment(user.student_id)
      .then((enrollment) => {
        if (!cancelled) setStudentEnrollmentId(enrollment.id);
      })
      .catch(() => {
        if (!cancelled) {
          setStudentEnrollmentId(null);
          setStudentEnrollmentError("No se pudo cargar tu matricula activa.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isStudent, user?.student_id]);

  useEffect(() => {
    if (!isRepresentative) {
      setRepresentativeEnrollmentIds([]);
      setRepresentativeEnrollmentError(null);
      setRepresentativeEnrollmentLoading(false);
      return;
    }

    let cancelled = false;
    setRepresentativeEnrollmentLoading(true);
    setRepresentativeEnrollmentError(null);

    (async () => {
      try {
        const representados =
          await representativeSelfService.getRepresentados();
        const enrollments = await Promise.all(
          representados.map(async (rep) => {
            try {
              const enrollment = await studentApiService.getActiveEnrollment(
                rep.studentId,
              );
              return enrollment.id;
            } catch {
              return null;
            }
          }),
        );
        const ids = Array.from(
          new Set(
            enrollments.filter((id): id is number => typeof id === "number"),
          ),
        );
        if (!cancelled) setRepresentativeEnrollmentIds(ids);
      } catch {
        if (!cancelled) {
          setRepresentativeEnrollmentIds([]);
          setRepresentativeEnrollmentError(
            "No se pudieron cargar las matriculas de tus representados.",
          );
        }
      } finally {
        if (!cancelled) setRepresentativeEnrollmentLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isRepresentative]);

  const scopeReady =
    (!isStudent || studentEnrollmentId !== null) &&
    (!isRepresentative || !representativeEnrollmentLoading);

  const loadScopedScores = useCallback(
    (params?: Parameters<typeof loadScores>[0]) => {
      if (isRepresentative) {
        return loadScoresForEnrollments(params, representativeEnrollmentIds);
      }

      return loadScores({
        ...params,
        enrollment: isStudent
          ? (studentEnrollmentId ?? undefined)
          : params?.enrollment,
      });
    },
    [
      isRepresentative,
      isStudent,
      loadScores,
      loadScoresForEnrollments,
      representativeEnrollmentIds,
      studentEnrollmentId,
    ],
  );

  useEffect(() => {
    if (activePeriodId !== null && scopeReady) {
      loadScopedScores({
        academic_period: activePeriodId,
        risk_type: selectedRiskType,
        page: 1,
        pageSize: 10,
      });
    }
  }, [activePeriodId, loadScopedScores, scopeReady, selectedRiskType]);

  useEffect(() => {
    if (calcStatus === "done" && !notifiedRef.current) {
      notifiedRef.current = true;
      toast("Calculo completado. Los puntajes se han actualizado.", "success");
      resetCalc();
      if (activePeriodId !== null) {
        loadScopedScores({
          academic_period: activePeriodId,
          risk_type: selectedRiskType,
          page: 1,
          pageSize: 10,
        });
      }
    }
  }, [
    calcStatus,
    activePeriodId,
    loadScopedScores,
    resetCalc,
    selectedRiskType,
  ]);

  useEffect(() => {
    if (calcStatus === "failed" && !notifiedRef.current) {
      notifiedRef.current = true;
      toast("Error al recalcular. Intenta de nuevo.", "error");
      const timer = setTimeout(() => resetCalc(), 2000);
      return () => clearTimeout(timer);
    }
  }, [calcStatus, resetCalc]);

  useEffect(() => {
    if (calcStatus === "idle") {
      notifiedRef.current = false;
    }
  }, [calcStatus]);

  useEffect(() => {
    if (calcStatus === "running" && calcTaskId) {
      fallbackTimerRef.current = setTimeout(() => {
        dispatch(addCompletedTaskId(calcTaskId));
      }, SOCKET_FALLBACK_TIMEOUT_MS);
    } else {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    }
    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [calcStatus, calcTaskId, dispatch]);

  const handleViewDetail = useCallback(
    (id: number) => navigate(`/analytics/risk-scores/${id}`),
    [navigate],
  );

  const handleRecalculate = useCallback(() => {
    if (!activePeriodId) return;
    notifiedRef.current = false;
    recalculate({
      academic_period_id: activePeriodId,
      risk_type: selectedRiskType,
    });
    setShowConfirm(false);
  }, [activePeriodId, recalculate, selectedRiskType]);

  const retryLoad = useCallback(() => {
    if (activePeriodId !== null && scopeReady) {
      loadScopedScores({
        academic_period: activePeriodId,
        risk_type: selectedRiskType,
        page: 1,
        pageSize: 10,
      });
    }
  }, [activePeriodId, loadScopedScores, scopeReady, selectedRiskType]);

  if (!activePeriod) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-text">
            Riesgo Academico
          </h1>
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface px-6 py-16">
          <BarChart3 className="mb-4 size-12 text-text-muted" />
          <h3 className="text-lg font-semibold text-text-secondary">
            Sin periodo activo
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            No hay un periodo academico activo. Activa un periodo para ver los
            puntajes de riesgo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Riesgo Academico
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {activePeriod.name} - {RISK_TYPE_LABELS[selectedRiskType]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="risk-type-view"
            className="text-sm font-medium text-text-secondary"
          >
            Riesgo:
          </label>
          <select
            id="risk-type-view"
            value={selectedRiskType}
            onChange={(e) => setSelectedRiskType(e.target.value as RiskTypeT)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading || calcStatus === "running"}
          >
            <option value="general">{RISK_TYPE_LABELS.general}</option>
            <option value="annual">{RISK_TYPE_LABELS.annual}</option>
            <option value="dropout">{RISK_TYPE_LABELS.dropout}</option>
          </select>
        </div>
      </div>

      {(error || studentEnrollmentError || representativeEnrollmentError) && (
        <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertTriangle className="size-4 shrink-0" />
          <span className="flex-1">
            {studentEnrollmentError ?? representativeEnrollmentError ?? error}
          </span>
          <button
            type="button"
            onClick={retryLoad}
            className="flex items-center gap-1 rounded-md border border-danger/30 bg-surface px-2 py-1 text-xs font-medium text-danger transition hover:bg-danger-bg"
          >
            <RotateCcw className="size-3" />
            Reintentar
          </button>
        </div>
      )}

      {calcStatus === "running" && (
        <div className="flex items-center gap-2 rounded-lg border border-info/30 bg-info-bg px-4 py-3 text-sm text-info">
          <RefreshCcw className="size-4 animate-spin shrink-0" />
          <span>
            Calculo de riesgo en segundo plano. Los resultados se actualizaran
            automaticamente...
          </span>
        </div>
      )}

      {!scopeReady &&
      !studentEnrollmentError &&
      !representativeEnrollmentError ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-10 text-center text-sm text-text-secondary">
          {isStudent ? "Cargando tu matricula..." : "Cargando matriculas..."}
        </div>
      ) : (
        <RiskScoreTable
          scores={scores}
          totalCount={totalCount}
          isLoading={isLoading}
          loadScores={loadScopedScores}
          academicPeriodId={activePeriodId ?? undefined}
          enrollmentId={
            isStudent ? (studentEnrollmentId ?? undefined) : undefined
          }
          riskType={selectedRiskType}
          onViewDetail={handleViewDetail}
          onRecalculate={() => setShowConfirm(true)}
          canRecalculate={canRecalculate}
          isCalculating={calcStatus === "running"}
        />
      )}

      {showConfirm && canRecalculate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
            <h3 className="text-lg font-bold text-text">Recalcular riesgos</h3>
            <div className="mt-4">
              <label
                htmlFor="risk-type-recalculate"
                className="mb-1 block text-sm font-medium text-text-secondary"
              >
                Tipo de riesgo
              </label>
              <select
                id="risk-type-recalculate"
                value={selectedRiskType}
                onChange={(e) =>
                  setSelectedRiskType(e.target.value as RiskTypeT)
                }
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                disabled={calcStatus === "running"}
              >
                <option value="general">{RISK_TYPE_LABELS.general}</option>
                <option value="annual">{RISK_TYPE_LABELS.annual}</option>
                <option value="dropout">{RISK_TYPE_LABELS.dropout}</option>
              </select>
            </div>
            <p className="mt-2 text-sm text-text-secondary">
              Estas seguro de recalcular {RISK_TYPE_LABELS[selectedRiskType]}{" "}
              para
              <strong> {activePeriod.name}</strong>? Esta operacion puede tomar
              unos segundos dependiendo de la cantidad de estudiantes.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleRecalculate}
                disabled={calcStatus === "running"}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-fg transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {calcStatus === "running"
                  ? "Calculando..."
                  : `Recalcular ${RISK_TYPE_LABELS[selectedRiskType]}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
