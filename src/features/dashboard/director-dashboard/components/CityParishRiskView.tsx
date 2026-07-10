import { ChevronLeft, Loader2, MapPin } from "lucide-react";
import { useMemo, useState } from "react";

import { RISK_LABELS } from "../../shared/dashboard.constants";

import type { RiskDistributionByGradeT } from "@features/analytics/analytics.types";

interface CityParishRiskViewProps {
  riskByCity: RiskDistributionByGradeT | undefined;
  riskByParish: RiskDistributionByGradeT | undefined;
  isLoading: boolean;
  onLoadCity: () => void;
  onLoadParish: () => void;
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim();
}

function matchParishesToCity(
  cityName: string,
  parishes: RiskDistributionByGradeT,
): [string, RiskDistributionByGradeT[string]][] {
  const normalizedCity = normalize(cityName);
  const cityParts = normalizedCity.split(/\s+/);

  return Object.entries(parishes).filter(([parishName]) => {
    const normalizedParish = normalize(parishName);
    return cityParts.some(
      (part) => part.length > 2 && normalizedParish.includes(part),
    );
  });
}

interface RiskCardProps {
  name: string;
  data: RiskDistributionByGradeT[string];
  isSelected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

function RiskCard({ name, data, isSelected, onClick, compact }: RiskCardProps) {
  const total = data.total;
  const pctRojo = total > 0 ? (data.rojo / total) * 100 : 0;
  const pctAmarillo = total > 0 ? (data.amarillo / total) * 100 : 0;
  const pctVerde = total > 0 ? (data.verde / total) * 100 : 0;

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onClick();
            }
          : undefined
      }
      className={`rounded-xl border bg-surface p-4 transition-all cursor-pointer hover:shadow-md ${
        isSelected
          ? "border-primary ring-2 ring-primary/20"
          : "border-border hover:border-border"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h4
          className={`font-semibold text-text truncate ${compact ? "text-sm" : "text-base"}`}
        >
          {name}
        </h4>
        <span
          className={`shrink-0 ml-2 font-medium text-text-secondary ${compact ? "text-xs" : "text-sm"}`}
        >
          {total} estud.
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="rounded-md bg-risk-high-bg border border-risk-high/30 p-2 text-center">
          <p
            className={`font-bold text-risk-high ${compact ? "text-sm" : "text-lg"}`}
          >
            {data.rojo}
          </p>
          <p className="text-[10px] text-risk-high font-medium leading-tight">
            {RISK_LABELS.rojo}
          </p>
          <p className="text-[10px] text-risk-high/70">{pctRojo.toFixed(0)}%</p>
        </div>
        <div className="rounded-md bg-risk-moderate-bg border border-risk-moderate/30 p-2 text-center">
          <p
            className={`font-bold text-risk-moderate ${compact ? "text-sm" : "text-lg"}`}
          >
            {data.amarillo}
          </p>
          <p className="text-[10px] text-risk-moderate font-medium leading-tight">
            {RISK_LABELS.amarillo}
          </p>
          <p className="text-[10px] text-risk-moderate/70">
            {pctAmarillo.toFixed(0)}%
          </p>
        </div>
        <div className="rounded-md bg-risk-low-bg border border-risk-low/30 p-2 text-center">
          <p
            className={`font-bold text-risk-low ${compact ? "text-sm" : "text-lg"}`}
          >
            {data.verde}
          </p>
          <p className="text-[10px] text-risk-low font-medium leading-tight">
            {RISK_LABELS.verde}
          </p>
          <p className="text-[10px] text-risk-low/70">{pctVerde.toFixed(0)}%</p>
        </div>
      </div>

      <div className="flex h-2.5 rounded-full overflow-hidden bg-muted">
        {data.rojo > 0 && (
          <div
            className="bg-risk-high transition-all"
            style={{ width: `${pctRojo}%` }}
          />
        )}
        {data.amarillo > 0 && (
          <div
            className="bg-risk-moderate transition-all"
            style={{ width: `${pctAmarillo}%` }}
          />
        )}
        {data.verde > 0 && (
          <div
            className="bg-risk-low transition-all"
            style={{ width: `${pctVerde}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function CityParishRiskView({
  riskByCity,
  riskByParish,
  isLoading,
  onLoadCity,
  onLoadParish,
}: CityParishRiskViewProps) {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const cityEntries = useMemo(
    () => Object.entries(riskByCity ?? {}),
    [riskByCity],
  );

  const filteredParishes = useMemo(() => {
    if (!selectedCity || !riskByParish) return [];
    return matchParishesToCity(selectedCity, riskByParish);
  }, [selectedCity, riskByParish]);

  const hasCityData = cityEntries.length > 0;
  const hasParishData = !!riskByParish;

  return (
    <div>
      <div className="mt-4">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">
          Ciudades
        </p>
        {!hasCityData ? (
          <button
            onClick={onLoadCity}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-text hover:bg-muted/80 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MapPin className="size-4" />
            )}
            Cargar ciudades
          </button>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cityEntries
                .sort(([, a], [, b]) => b.total - a.total)
                .map(([city, data]) => (
                  <RiskCard
                    key={city}
                    name={city}
                    data={data}
                    isSelected={selectedCity === city}
                    onClick={() =>
                      setSelectedCity(selectedCity === city ? null : city)
                    }
                  />
                ))}
            </div>

            {selectedCity && (
              <div className="mt-6 pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                    Parroquias de {selectedCity}
                  </p>
                  <button
                    onClick={() => setSelectedCity(null)}
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80"
                  >
                    <ChevronLeft className="size-3" />
                    Volver
                  </button>
                </div>

                {!hasParishData ? (
                  <button
                    onClick={onLoadParish}
                    disabled={isLoading}
                    className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-text hover:bg-muted/80 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <MapPin className="size-4" />
                    )}
                    Cargar parroquias
                  </button>
                ) : filteredParishes.length === 0 ? (
                  <p className="text-sm text-text-muted py-4 text-center">
                    No se encontraron parroquias asociadas a {selectedCity}.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredParishes
                      .sort(([, a], [, b]) => b.total - a.total)
                      .map(([parish, data]) => (
                        <RiskCard
                          key={parish}
                          name={parish}
                          data={data}
                          compact
                        />
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
