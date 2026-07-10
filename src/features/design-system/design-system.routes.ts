import { lazy } from "react";

import type { RoutesConfigItem } from "@app/routes.config";

const DesignSystemPage = lazy(() =>
  import("./DesignSystemPage").then((m) => ({ default: m.DesignSystemPage })),
);

export const designSystemRoutes: RoutesConfigItem[] = [
  {
    key: "design-system",
    path: "/design-system",
    element: DesignSystemPage,
    permission: [],
    roles: [],
    title: "Design System",
    icon: null,
    isVisibleInNavbar: false,
    order: 999,
  } satisfies RoutesConfigItem,
];
