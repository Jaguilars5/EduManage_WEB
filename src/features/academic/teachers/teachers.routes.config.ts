import { GraduationCap } from "lucide-react";
import { lazy } from "react";

import { UserRoleEnum } from "@features/auth";
import { CLASS_SCHEDULE_PERMISSIONS } from "@features/academic/class-schedule";
import { TEACHER_SUBJECT_SECTION_PERMISSIONS } from "@features/academic/teacher-subject-section";

import { ACADEMIC_ROUTES } from "../academic.routes";
import { TEACHERS_PERMISSIONS } from "./teachers.constants";
import { TEACHERS_ROUTES } from "./teachers.routes";

import type { RoutesConfigItem } from "@app/routes.config";

export const teachersRoutes: RoutesConfigItem[] = [
  {
    key: "teachers",
    isVisibleInNavbar: true,
    icon: GraduationCap,
    title: "Docentes",
    order: 4,
    permission: [TEACHERS_PERMISSIONS.GET],
    roles: [UserRoleEnum.DIRECTOR],
    children: [
      {
        key: "teachers-list",
        path: TEACHERS_ROUTES.LIST,
        element: lazy(() => import("@features/academic/teachers/TeachersPage")),
        permission: [TEACHERS_PERMISSIONS.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Lista de Docentes",
        isVisibleInNavbar: true,
        icon: null,
        order: 1,
      },
      {
        key: "teacher-subject-sections",
        path: ACADEMIC_ROUTES.TEACHER_SUBJECT_SECTIONS,
        element: lazy(
          () =>
            import("@features/academic/teacher-subject-section/TeacherSubjectSectionPage"),
        ),
        permission: [TEACHER_SUBJECT_SECTION_PERMISSIONS.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Asignación Docente",
        isVisibleInNavbar: true,
        icon: null,
        order: 2,
      },
      {
        key: "class-schedules",
        path: ACADEMIC_ROUTES.CLASS_SCHEDULES,
        element: lazy(
          () =>
            import("@features/academic/class-schedule/ClassSchedulePage"),
        ),
        permission: [CLASS_SCHEDULE_PERMISSIONS.GET],
        roles: [UserRoleEnum.DIRECTOR],
        title: "Horarios",
        isVisibleInNavbar: true,
        icon: null,
        order: 3,
      },
    ],
  },
];
