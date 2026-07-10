import { useCallback, useEffect, useState } from "react";

import { scoringConfigService } from "../scoring-config/scoring-config.service";
import { modelEvaluatorService } from "./model-evaluator.service";

import type { RiskScoringConfigT } from "../scoring-config/scoring-config.types";
import type {
  SimulateParamsT,
  SimulateResponseT,
} from "./model-evaluator.types";

export const useModelEvaluatorController = () => {
  const [result, setResult] = useState<SimulateResponseT | null>(null);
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

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    result,
    isLoading,
    error,
    evaluate,
    reset,
    institutionConfig,
    configLoading,
    loadInstitutionConfig,
  };
};

export type ModelEvaluatorControllerT = ReturnType<
  typeof useModelEvaluatorController
>;
