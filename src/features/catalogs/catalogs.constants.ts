import { BookOpen, FileBadge, MapPin, MapPinned } from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { CatalogKeyT } from "./catalogs.types";

export const CATALOG_ROUTES = {
  CITIES: "/catalogs/cities",
  PARISHES: "/catalogs/parishes",
  DOCUMENT_TYPES: "/catalogs/document-types",
  SPECIAL_NEEDS_TYPES: "/catalogs/special-needs-types",
} as const;

export const CATALOG_PERMISSIONS = {
  CITY: {
    GET: "people.view_city",
    CREATE: "people.create_city",
    UPDATE: "people.update_city",
    DELETE: "people.delete_city",
  },
  PARISH: {
    GET: "people.view_parish",
    CREATE: "people.create_parish",
    UPDATE: "people.update_parish",
    DELETE: "people.delete_parish",
  },
  DOCUMENT_TYPE: {
    GET: "people.view_document_type",
    CREATE: "people.create_document_type",
    UPDATE: "people.update_document_type",
    DELETE: "people.delete_document_type",
  },
  SPECIAL_NEEDS_TYPE: {
    GET: "students.view_special_needs_type",
    CREATE: "students.create_special_needs_type",
    UPDATE: "students.update_special_needs_type",
    DELETE: "students.delete_special_needs_type",
  },
} as const;

export interface CatalogConfigT {
  key: CatalogKeyT;
  endpoint: string;
  title: string;
  description: string;
  singular: string;
  searchPlaceholder: string;
  emptyMessage: string;
  icon: LucideIcon;
  permissions: {
    GET: string;
    CREATE: string;
    UPDATE: string;
    DELETE: string;
  };
  hasDescription?: boolean;
  hasParishType?: boolean;
  hasCity?: boolean;
}

export const CATALOG_CONFIGS: Record<CatalogKeyT, CatalogConfigT> = {
  cities: {
    key: "cities",
    endpoint: "/api/people/cities/",
    title: "Ciudades",
    description: "Gestiona las ciudades disponibles para personas",
    singular: "Ciudad",
    searchPlaceholder: "Filtrar ciudades...",
    emptyMessage: "No se encontraron ciudades",
    icon: MapPin,
    permissions: CATALOG_PERMISSIONS.CITY,
  },
  parishes: {
    key: "parishes",
    endpoint: "/api/people/parishes/",
    title: "Parroquias",
    description: "Gestiona parroquias urbanas y rurales por ciudad",
    singular: "Parroquia",
    searchPlaceholder: "Filtrar parroquias...",
    emptyMessage: "No se encontraron parroquias",
    icon: MapPinned,
    permissions: CATALOG_PERMISSIONS.PARISH,
    hasParishType: true,
    hasCity: true,
  },
  documentTypes: {
    key: "documentTypes",
    endpoint: "/api/people/document-types/",
    title: "Tipos de Documento",
    description: "Gestiona los tipos de documento usados en personas",
    singular: "Tipo de Documento",
    searchPlaceholder: "Filtrar tipos de documento...",
    emptyMessage: "No se encontraron tipos de documento",
    icon: FileBadge,
    permissions: CATALOG_PERMISSIONS.DOCUMENT_TYPE,
  },
  specialNeedsTypes: {
    key: "specialNeedsTypes",
    endpoint: "/api/students/special-needs-types/",
    title: "Tipos de Necesidad Especial",
    description: "Gestiona los tipos de NEE asignables a estudiantes",
    singular: "Tipo de Necesidad Especial",
    searchPlaceholder: "Filtrar tipos de NEE...",
    emptyMessage: "No se encontraron tipos de NEE",
    icon: BookOpen,
    permissions: CATALOG_PERMISSIONS.SPECIAL_NEEDS_TYPE,
    hasDescription: true,
  },
};
