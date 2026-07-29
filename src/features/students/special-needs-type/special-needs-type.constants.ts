export const SPECIAL_NEEDS_TYPE_ENDPOINTS = {
  LIST: "/api/students/special-needs-types/",
  CREATE: "/api/students/special-needs-types/",
  DETAIL: (id: number) => `/api/students/special-needs-types/${id}/`,
} as const;

export const SPECIAL_NEEDS_TYPE_PERMISSIONS = {
  GET: "students.view_special_needs_type",
  CREATE: "students.create_special_needs_type",
  UPDATE: "students.update_special_needs_type",
  DELETE: "students.delete_special_needs_type",
} as const;
