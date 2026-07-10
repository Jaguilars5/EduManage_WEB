import { USER_ENDPOINTS } from "@features/iam/users/users.constants";

export const TEACHERS_ENDPOINTS = {
  LIST: USER_ENDPOINTS.TEACHERS,
  CREATE: USER_ENDPOINTS.CREATE,
  GET: USER_ENDPOINTS.GET,
  UPDATE: USER_ENDPOINTS.UPDATE,
  SOFT_DELETE: USER_ENDPOINTS.SOFT_DELETE,
  CHANGE_PASSWORD: USER_ENDPOINTS.CHANGE_PASSWORD,
  ROLES: "/api/iam/roles/",
} as const;

export const TEACHERS_PERMISSIONS = {
  GET: "iam.view_user",
  CREATE: "iam.create_user",
  UPDATE: "iam.update_user",
  DELETE: "iam.delete_user",
} as const;
