export const REPRESENTATIVE_ENDPOINTS = {
  LIST: "/api/students/student-representative/",
  DETAIL: (id: number) => `/api/students/student-representative/${id}/`,
  SOFT_DELETE: (id: number) =>
    `/api/students/student-representative/${id}/soft-delete/`,
} as const;
export const REPRESENTATIVE_PERMISSIONS = {
  GET: "students.view_representative_relationship",
  CREATE: "students.create_representative_relationship",
  UPDATE: "students.update_representative_relationship",
  DELETE: "students.delete_representative_relationship",
} as const;
