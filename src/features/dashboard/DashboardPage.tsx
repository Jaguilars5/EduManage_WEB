import { UserRoleEnum } from "@features/auth";
import { selectAuthUser } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";

import { DirectorDashboard } from "./director-dashboard/DirectorDashboard";
import { RepresentativeDashboard } from "./representative-dashboard/RepresentativeDashboard";
import { StudentDashboard } from "./student-dashboard/StudentDashboard";
import { TeacherDashboard } from "./teacher-dashboard/TeacherDashboard";

export default function DashboardPage() {
  const user = useAppSelector(selectAuthUser);
  const role = user?.role;
  const userName = user?.names ?? "";

  switch (role) {
    case UserRoleEnum.STUDENT:
      return <StudentDashboard userName={userName} />;
    case UserRoleEnum.REPRESENTATIVE:
      return <RepresentativeDashboard userName={userName} />;
    case UserRoleEnum.TEACHER:
      return <TeacherDashboard userName={userName} />;
    case UserRoleEnum.DIRECTOR:
      return <DirectorDashboard />;
    default:
      console.warn("Unknown user role:", role);
      return <div>Rol de usuario desconocido</div>;
  }
}
