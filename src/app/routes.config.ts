import { BarChart3, Beaker, LayoutDashboard, Settings2 } from "lucide-react";
import { lazy } from "react";

import { academicRoutes } from "@features/academic/academic.routes.config";
import { teachersRoutes } from "@features/academic/teachers/teachers.routes.config";
import { ANALYTICS_RISK_PERMISSIONS } from "@features/analytics/analytics.constants";
import { EARLY_ALERT_PERMISSIONS } from "@features/analytics/early-alerts/early-alerts.constants";
import { SCORING_CONFIG_PERMISSIONS } from "@features/analytics/scoring-config";
import { attendanceRoutes } from "@features/attendance/attendance.routes.config";
import { UserRoleEnum } from "@features/auth/auth.constants";
import { behaviorRoutes } from "@features/behavior/behavior.routes.config";
import { catalogsRoutes } from "@features/catalogs/catalogs.routes.config";
import { designSystemRoutes } from "@features/design-system";
import { gradingRoutes } from "@features/grading/grading.routes.config";
import { iamRoutes } from "@features/iam/iam.routes.config";
import { institutionsRoutes } from "@features/institutions/institutions.routes.config";
import { representativeRoutes } from "@features/representative/representative.routes.config";
import { studentsRoutes } from "@features/students/students.routes.config";

import { PROFILE_ROUTE, PROTECTED_ROUTES } from "./routes";

import type { LucideIcon } from "lucide-react";

import type { UserRoleT } from "@features/auth/auth.types";
const DashboardPage = lazy(() => import("@features/dashboard/DashboardPage"));

const LoginPage = lazy(() => import("@features/auth/LoginPage"));
const ResetPasswordPage = lazy(
  () => import("@features/auth/ResetPasswordPage"),
);
export interface BaseRoutesConfig {
  key: string;
  icon: LucideIcon | null;
  isVisibleInNavbar: boolean;
  permission: string[];
  roles: UserRoleT[];
  title: string;
  order: number;
}

export interface RouteConfig extends BaseRoutesConfig {
  path: string;
  element: ReturnType<typeof lazy>;
}

export interface RoutesConfigGroup extends BaseRoutesConfig {
  path?: string;
  element?: never;
  children: RouteConfig[];
}

export type RoutesConfigItem = RouteConfig | RoutesConfigGroup;

export const publicRoutes: RouteConfig[] = [
  {
    key: "login",
    path: "/login",
    element: LoginPage,
    permission: [],
    roles: [],
    title: "Inicio de Sesión",
    icon: null,
    isVisibleInNavbar: false,
    order: 1,
  },
  {
    key: "reset-password",
    path: "/reset-password/:uid/:token",
    element: ResetPasswordPage,
    permission: [],
    roles: [],
    title: "Recuperar contraseña",
    icon: null,
    isVisibleInNavbar: false,
    order: 2,
  },
];

export const protectedRoutes: RoutesConfigItem[] = [
  {
    key: "dashboard",
    path: PROTECTED_ROUTES.DASHBOARD,
    element: DashboardPage,
    permission: [],
    roles: [],
    title: "Dashboard",
    isVisibleInNavbar: true,
    icon: LayoutDashboard,
    order: 1,
  },
  {
    key: "profile",
    path: PROFILE_ROUTE,
    element: lazy(() => import("@features/profile/ProfilePage")),
    permission: [],
    roles: [],
    title: "Mi Perfil",
    isVisibleInNavbar: false,
    icon: null,
    order: 1,
  },
  ...institutionsRoutes,
  ...teachersRoutes,
  ...academicRoutes,
  ...gradingRoutes,
  ...attendanceRoutes,
  ...behaviorRoutes,
  ...catalogsRoutes,
  ...studentsRoutes,
  ...representativeRoutes,
  ...iamRoutes,
  ...designSystemRoutes,
  {
    key: "analytics",
    isVisibleInNavbar: true,
    icon: BarChart3,
    title: "Analítica",
    order: 9,
    permission: [ANALYTICS_RISK_PERMISSIONS.VIEW],
    roles: [
      UserRoleEnum.DIRECTOR,
      UserRoleEnum.COUNSELOR,
      UserRoleEnum.RECTOR,
      UserRoleEnum.TEACHER,
      UserRoleEnum.STUDENT,
      UserRoleEnum.REPRESENTATIVE,
    ],
    children: [
      {
        key: "early-alerts",
        path: PROTECTED_ROUTES.ANALYTICS_EARLY_ALERTS,
        element: lazy(
          () => import("@features/analytics/early-alerts/EarlyAlertPage"),
        ),
        permission: [EARLY_ALERT_PERMISSIONS.GET],
        roles: [
          UserRoleEnum.DIRECTOR,
          UserRoleEnum.TEACHER,
          UserRoleEnum.COUNSELOR,
        ],
        title: "Alertas Tempranas",
        isVisibleInNavbar: true,
        icon: null,
        order: 1,
      },
      {
        key: "risk-scores",
        path: PROTECTED_ROUTES.ANALYTICS_RISK_SCORES,
        element: lazy(
          () => import("@features/analytics/risk-scores/RiskScoreListPage"),
        ),
        permission: [ANALYTICS_RISK_PERMISSIONS.VIEW],
        roles: [
          UserRoleEnum.DIRECTOR,
          UserRoleEnum.COUNSELOR,
          UserRoleEnum.TEACHER,
          UserRoleEnum.STUDENT,
          UserRoleEnum.REPRESENTATIVE,
        ],
        title: "Riesgo Académico",
        isVisibleInNavbar: true,
        icon: null,
        order: 1,
      },
      {
        key: "risk-scores-detail",
        path: PROTECTED_ROUTES.ANALYTICS_RISK_SCORE_DETAIL,
        element: lazy(
          () => import("@features/analytics/risk-scores/RiskScoreDetailPage"),
        ),
        permission: [ANALYTICS_RISK_PERMISSIONS.VIEW],
        roles: [
          UserRoleEnum.DIRECTOR,
          UserRoleEnum.COUNSELOR,
          UserRoleEnum.TEACHER,
          UserRoleEnum.STUDENT,
          UserRoleEnum.REPRESENTATIVE,
        ],
        title: "Detalle de Riesgo",
        isVisibleInNavbar: false,
        icon: null,
        order: 1,
      },
      {
        key: "scoring-config",
        path: PROTECTED_ROUTES.ANALYTICS_SCORING_CONFIG,
        element: lazy(() =>
          import("@features/analytics/scoring-config").then((m) => ({
            default: m.ScoringConfigPage,
          })),
        ),
        permission: [SCORING_CONFIG_PERMISSIONS.VIEW],
        roles: [UserRoleEnum.DIRECTOR, UserRoleEnum.RECTOR],
        title: "Motor de Riesgo",
        isVisibleInNavbar: true,
        icon: Settings2,
        order: 2,
      },
      {
        key: "model-evaluator",
        path: PROTECTED_ROUTES.ANALYTICS_MODEL_EVALUATOR,
        element: lazy(
          () =>
            import("@features/analytics/model-evaluator/ModelEvaluatorPage"),
        ),
        permission: [SCORING_CONFIG_PERMISSIONS.VIEW],
        roles: [UserRoleEnum.DIRECTOR, UserRoleEnum.RECTOR],
        title: "Simulador de Riesgo",
        isVisibleInNavbar: true,
        icon: Beaker,
        order: 3,
      },
      {
        key: "academic-risk",
        path: PROTECTED_ROUTES.ANALYTICS_ACADEMIC_RISK,
        element: lazy(
          () => import("@features/analytics/pages/AcademicRiskPage"),
        ),
        permission: [ANALYTICS_RISK_PERMISSIONS.VIEW],
        roles: [
          UserRoleEnum.DIRECTOR,
          UserRoleEnum.TEACHER,
          UserRoleEnum.COUNSELOR,
          UserRoleEnum.STUDENT,
          UserRoleEnum.REPRESENTATIVE,
        ],
        title: "Riesgo por Materia y Anual",
        isVisibleInNavbar: false,
        icon: null,
        order: 4,
      },
    ],
  },
];
