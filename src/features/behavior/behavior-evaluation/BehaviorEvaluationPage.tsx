import { Calculator, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { selectClassname } from "@app/styles/styles";
import { selectUserPermissions } from "@features/auth/auth.slice";
import { CustomSelect } from "@shared/components/Form";
import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";
import { useSchoolYearOptions } from "@shared/hooks/useSchoolYearOptions";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { useEnrollmentOptions } from "../conduct-incident/hooks/useConductIncidentOptions";
import { BEHAVIOR_EVALUATION_PERMISSIONS } from "./behavior-evaluation.constants";
import { BehaviorEvaluationFormModal } from "./components/BehaviorEvaluationFormModal";
import { BehaviorEvaluationTable } from "./components/BehaviorEvaluationTable";
import { BehaviorEvaluationViewModal } from "./components/BehaviorEvaluationViewModal";
import { useBehaviorEvaluationController } from "./hooks/useBehaviorEvaluationController";
import { useBehaviorEvaluationForm } from "./hooks/useBehaviorEvaluationForm";

import type { BehaviorEvaluationT } from "./behavior-evaluation.types";
export default function BehaviorEvaluationPage() {
  const permissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(
    permissions,
    BEHAVIOR_EVALUATION_PERMISSIONS.CREATE,
  );
  const canEdit = hasPermission(
    permissions,
    BEHAVIOR_EVALUATION_PERMISSIONS.UPDATE,
  );

  const { items, totalCount, isLoading, loadItems, updateItem, calculateItem } =
    useBehaviorEvaluationController();

  const {
    isOpen,
    editingItem,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  } = useBehaviorEvaluationForm({ update: updateItem });

  const { enrollmentOptions } = useEnrollmentOptions();
  const { allSchoolYearOptions, activeSchoolYearId } =
    useSchoolYearOptions(false);

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isCalculateOpen, setIsCalculateOpen] = useState(false);
  const [calculateSchoolYearId, setCalculateSchoolYearId] = useState<
    number | null
  >(null);
  const [calculateEnrollmentId, setCalculateEnrollmentId] = useState<
    number | null
  >(null);
  const [calculatePeriodId, setCalculatePeriodId] = useState<number | null>(
    null,
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const {
    academicPeriodOptions: calculateAcademicPeriodOptions,
    activeAcademicPeriodId: calculateActiveAcademicPeriodId,
  } = useAcademicPeriodOptions(false, calculateSchoolYearId ?? undefined);

  const openViewModal = useCallback((evaluation: BehaviorEvaluationT) => {
    setViewingId(evaluation.id);
    setIsViewOpen(true);
  }, []);
  const closeViewModal = useCallback(() => {
    setIsViewOpen(false);
    setViewingId(null);
  }, []);
  const openCalculateModal = useCallback(() => {
    setIsCalculateOpen(true);
  }, []);
  const closeCalculateModal = useCallback(() => {
    setIsCalculateOpen(false);
    setCalculateSchoolYearId(null);
    setCalculateEnrollmentId(null);
    setCalculatePeriodId(null);
  }, []);

  const handleCalculate = useCallback(async () => {
    if (!calculatePeriodId) return;
    setIsCalculating(true);
    await calculateItem({
      enrollment_id: calculateEnrollmentId,
      academic_period_id: calculatePeriodId,
    });
    setIsCalculating(false);
    closeCalculateModal();
  }, [
    calculateEnrollmentId,
    calculatePeriodId,
    calculateItem,
    closeCalculateModal,
  ]);

  const handleOverride = useCallback(
    (evaluation: BehaviorEvaluationT) => {
      openModal(evaluation);
    },
    [openModal],
  );

  const handleOpenCalculateModal = useCallback(() => {
    setCalculateSchoolYearId(activeSchoolYearId);
    setCalculatePeriodId(null);
    openCalculateModal();
  }, [activeSchoolYearId, openCalculateModal]);

  useEffect(() => {
    if (!isCalculateOpen || calculatePeriodId || !calculateActiveAcademicPeriodId) {
      return;
    }
    setCalculatePeriodId(calculateActiveAcademicPeriodId);
  }, [isCalculateOpen, calculatePeriodId, calculateActiveAcademicPeriodId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Evaluaciones de Conducta
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestion de evaluaciones conductuales de estudiantes
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={handleOpenCalculateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Calculator className="size-4" />
            Calcular Evaluación
          </button>
        )}
      </div>

      <BehaviorEvaluationTable
        behaviorEvaluations={items}
        totalCount={totalCount}
        isLoading={isLoading}
        loadBehaviorEvaluations={loadItems}
        onEdit={handleOverride}
        onView={openViewModal}
        canEdit={canEdit}
        defaultSchoolYearId={activeSchoolYearId ?? undefined}
      />

      {isCalculateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeCalculateModal}
          />
          <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-text">
                  Calcular Evaluacion
                </h3>
                <p className="mt-0.5 text-sm text-text-secondary">
                  Seleccione el estudiante y periodo para calcular
                </p>
              </div>
              <button
                type="button"
                onClick={closeCalculateModal}
                className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              >
                <Plus className="size-5 rotate-45" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <CustomSelect
                label="Ano lectivo"
                name="school_year_id"
                value={calculateSchoolYearId ?? ""}
                onChange={(option) => {
                  setCalculateSchoolYearId(
                    option.value ? Number(option.value) : null,
                  );
                  setCalculatePeriodId(null);
                }}
                options={allSchoolYearOptions}
                className={selectClassname}
              />
              <CustomSelect
                label="Estudiante"
                name="enrollment_id"
                value={calculateEnrollmentId ?? ""}
                onChange={(option) =>
                  setCalculateEnrollmentId(
                    option.value ? Number(option.value) : null,
                  )
                }
                options={[{ label: "Todos", value: "" }, ...enrollmentOptions]}
                className={selectClassname}
              />
              <CustomSelect
                label="Período Académico"
                name="academic_period_id"
                value={calculatePeriodId ?? ""}
                onChange={(option) =>
                  setCalculatePeriodId(
                    option.value ? Number(option.value) : null,
                  )
                }
                options={calculateAcademicPeriodOptions}
                className={selectClassname}
              />
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={closeCalculateModal}
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCalculate}
                disabled={
                  isCalculating || !calculatePeriodId
                }
                className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCalculating ? (
                  <>
                    <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Calculando...
                  </>
                ) : (
                  "Calcular"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <BehaviorEvaluationFormModal
        key={editingItem?.id ?? "edit"}
        isOpen={isOpen}
        onClose={closeModal}
        editingEvaluation={editingItem}
        onSubmit={handleSubmit}
        submitErrors={submitErrors}
      />
      <BehaviorEvaluationViewModal
        isOpen={isViewOpen}
        evaluationId={viewingId}
        onClose={closeViewModal}
        onEdit={handleOverride}
      />
    </div>
  );
}
