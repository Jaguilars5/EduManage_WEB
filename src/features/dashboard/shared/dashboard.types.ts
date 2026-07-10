import type { ReactNode, ElementType } from "react";

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export interface SectionTitleProps {
  icon: ElementType;
  title: string;
  iconColor?: string;
}

export interface StatCardProps {
  label: string;
  value: string;
  icon: ElementType;
  valueColor?: string;
}

export interface RiskBarProps {
  label: string;
  value: number;
  total: number;
  color: string;
}

export interface PctBarProps {
  label: string;
  pct: number;
  suffix?: string;
}
