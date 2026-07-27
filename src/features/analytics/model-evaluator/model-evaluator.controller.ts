import { useCallback, useEffect, useState } from "react";

import { scoringConfigService } from "../scoring-config/scoring-config.service";
import { modelEvaluatorService } from "./model-evaluator.service";

import type { RiskScoringConfigT } from "../scoring-config/scoring-config.types";
import type {
  ProbabilityModelResultT,
  SimulateAnnualParamsT,
  SimulateDropoutParamsT,
  SimulateParamsT,
  SimulateResponseT,
  SimulateSubjectParamsT,
} from "./model-evaluator.types";

export const useModelEvaluatorController = () => {
  const [result, setResult] = useState<SimulateResponseT | null>(null);
  const [subjectResult, setSubjectResult] =
    useState<ProbabilityModelResultT | null>(null);
  const [annualResult, setAnnualResult] =
    useState<ProbabilityModelResultT | null>(null);
  const [dropoutResult, setDropoutResult] =
    useState<ProbabilityModelResultT | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [institutionConfig, setInstitutionConfig] =
    useState<RiskScoringConfigT | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  const loadInstitutionConfig = useCallback(async () => {
    setConfigLoading(true);
    try {
      const config = await scoringConfigService.get();
      setInstitutionConfig(config);
    } catch {
      setInstitutionConfig(null);
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    scoringConfigService
      .get()
      .then((config) => {
        if (!cancelled) setInstitutionConfig(config);
      })
      .catch(() => {
        if (!cancelled) setInstitutionConfig(null);
      })
      .finally(() => {
        if (!cancelled) setConfigLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const evaluate = useCallback(async (params: SimulateParamsT) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await modelEvaluatorService.simulate({
        ...params,
        try_ml: true,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al simular");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const evaluateSubject = useCallback(async (params: SimulateSubjectParamsT) => {
    setIsLoading(true);
    setError(null);
    setSubjectResult(null);
    try {
      setSubjectResult(await modelEvaluatorService.simulateSubject(params));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al simular");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const evaluateAnnual = useCallback(async (params: SimulateAnnualParamsT) => {
    setIsLoading(true);
    setError(null);
    setAnnualResult(null);
    try {
      setAnnualResult(await modelEvaluatorService.simulateAnnual(params));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al simular");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const evaluateDropout = useCallback(async (params: SimulateDropoutParamsT) => {
    setIsLoading(true);
    setError(null);
    setDropoutResult(null);
    try {
      setDropoutResult(await modelEvaluatorService.simulateDropout(params));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al simular");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setSubjectResult(null);
    setAnnualResult(null);
    setDropoutResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    result,
    subjectResult,
    annualResult,
    dropoutResult,
    isLoading,
    error,
    evaluate,
    evaluateSubject,
    evaluateAnnual,
    evaluateDropout,
    reset,
    institutionConfig,
    configLoading,
    loadInstitutionConfig,
  };
};

export type ModelEvaluatorControllerT = ReturnType<
  typeof useModelEvaluatorController
>;
