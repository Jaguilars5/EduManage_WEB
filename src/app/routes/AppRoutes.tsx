import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { publicRoutes } from "@app/routes.config";
import { Layout } from "@shared/components/Layout/Layout";

import { useAllowedRoutes } from "../../shared/hooks/useAllowedRoutes";
import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";

const NotFoundPage = lazy(() => import("@shared/pages/NotFoundPage"));
const ForceChangePasswordPage = lazy(
  () => import("@features/auth/ForceChangePasswordPage"),
);

export const AppRoutes = () => {
  const allowedRoutes = useAllowedRoutes();

  return (
    <Suspense
      fallback={
        <div
          className="size-6 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin"
          aria-label="Cargando"
        />
      }
    >
      <Routes>
        {publicRoutes.map(
          (route) =>
            route.element && (
              <Route
                key={route.path}
                path={route.path}
                element={
                  <PublicRoute>
                    <route.element />
                  </PublicRoute>
                }
              />
            ),
        )}

        <Route element={<PrivateRoute />}>
          <Route
            path="/change-password"
            element={<ForceChangePasswordPage />}
          />
          <Route element={<Layout />}>
            {allowedRoutes.map(
              (route) =>
                route.element && (
                  <Route
                    key={route.path}
                    path={route.path}
                    element={<route.element />}
                  />
                ),
            )}
          </Route>
        </Route>

        <Route path="/" element={<Navigate to={PROTECTED_ROUTES.DASHBOARD} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
