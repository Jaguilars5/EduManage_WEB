import { Tags } from "lucide-react";
import { lazy } from "react";

import { UserRoleEnum } from "@features/auth";

import { CATALOG_PERMISSIONS, CATALOG_ROUTES } from "./catalogs.constants";

import type { RoutesConfigItem } from "@app/routes.config";

export const catalogsRoutes: RoutesConfigItem[] = [
  {
    key: "catalogs",
    isVisibleInNavbar: true,
    icon: Tags,
    title: "Catálogos",
    order: 10,
    permission: [
      CATALOG_PERMISSIONS.CITY.GET,
      CATALOG_PERMISSIONS.PARISH.GET,
      CATALOG_PERMISSIONS.DOCUMENT_TYPE.GET,
      CATALOG_PERMISSIONS.SPECIAL_NEEDS_TYPE.GET,
    ],
    roles: [UserRoleEnum.DIRECTOR],
    children: [
      {
        key: "catalog-cities",
        path: CATALOG_ROUTES.CITIES,
        element: lazy(() => import("@features/catalogs/pages/CitiesPage")),
        permission: [CATALOG_PERMISSIONS.CITY.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Ciudades",
        isVisibleInNavbar: true,
        icon: null,
        order: 1,
      },
      {
        key: "catalog-parishes",
        path: CATALOG_ROUTES.PARISHES,
        element: lazy(() => import("@features/catalogs/pages/ParishesPage")),
        permission: [CATALOG_PERMISSIONS.PARISH.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Parroquias",
        isVisibleInNavbar: true,
        icon: null,
        order: 2,
      },
      {
        key: "catalog-document-types",
        path: CATALOG_ROUTES.DOCUMENT_TYPES,
        element: lazy(
          () => import("@features/catalogs/pages/DocumentTypesPage"),
        ),
        permission: [CATALOG_PERMISSIONS.DOCUMENT_TYPE.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Tipos de Documento",
        isVisibleInNavbar: true,
        icon: null,
        order: 3,
      },
      {
        key: "catalog-special-needs-types",
        path: CATALOG_ROUTES.SPECIAL_NEEDS_TYPES,
        element: lazy(
          () => import("@features/catalogs/pages/SpecialNeedsTypesPage"),
        ),
        permission: [CATALOG_PERMISSIONS.SPECIAL_NEEDS_TYPE.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Tipos de NEE",
        isVisibleInNavbar: true,
        icon: null,
        order: 4,
      },
    ],
  },
];
