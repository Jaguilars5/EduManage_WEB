import { useEffect, useMemo, useState } from "react";

import {
    subjectOfferingService
} from "@features/academic/subject-offering/subject-offering.service";
import { activityTypeService } from "@features/grading/activity-types/activity-types.service";
import { useAcademicPeriodOptions } from "@shared/hooks/useAcademicPeriodOptions";

interface Option {
  label: string;
  value: string;
}

/**
 * Opciones para los filtros de la página de calificaciones del estudiante.
 *
 * Las opciones NO se construyen a partir de las actividades cargadas, sino que
 * se obtienen de sus catálogos/servicios:
 *  - Períodos: catálogo de períodos académicos.
 *  - Tipos de actividad: catálogo de tipos de actividad.
 *  - Materias: ofertas de materia de la sección en la que el estudiante está
 *    matriculado (por eso se filtran por `sectionId`).
 */
export const useStudentGradeOptions = (sectionId: number | null) => {
  const { academicPeriodOptions } = useAcademicPeriodOptions();
  const [activityTypeOptions, setActivityTypeOptions] = useState<Option[]>([]);
  const [fetchedSubjectOptions, setFetchedSubjectOptions] = useState<Option[]>(
    [],
  );

  const subjectOptions = useMemo(
    () => (sectionId ? fetchedSubjectOptions : []),
    [sectionId, fetchedSubjectOptions],
  );

  useEffect(() => {
    let cancelled = false;
    activityTypeService
      .list({ page: 1, pageSize: 100 })
      .then(({ items }) => {
        if (cancelled) return;
        setActivityTypeOptions(
          items
            .filter((i) => i.is_active)
            .map((i) => ({ label: i.name, value: String(i.id) })),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sectionId) return;
    let cancelled = false;
    subjectOfferingService
      .list({ page: 1, pageSize: 100, filters: { section: sectionId } })
      .then(({ items }) => {
        if (cancelled) return;
        setFetchedSubjectOptions(
          items.map((i) => ({
            label: i.subject_academic_config_name,
            value: String(i.id),
          })),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sectionId]);

  return {
    periodOptions: academicPeriodOptions,
    activityTypeOptions,
    subjectOptions,
  };
};
