import StudentSchedulePage from "@features/student/StudentSchedulePage";

import { RepresentadoSelector } from "./components/RepresentadoSelector";
import { useRepresentados } from "./useRepresentados";

export default function RepresentativeSchedulePage() {
  const {
    representados,
    selectedStudentId,
    setSelectedStudentId,
    loading,
    error,
  } = useRepresentados();

  return (
    <div className="space-y-4">
      <RepresentadoSelector
        title="Horario"
        description="Consulta el horario de clases de tus representados"
        representados={representados}
        selectedStudentId={selectedStudentId}
        onSelect={setSelectedStudentId}
        loading={loading}
        error={error}
      />

      {selectedStudentId != null && (
        <StudentSchedulePage
          key={selectedStudentId}
          studentId={selectedStudentId}
          embedded
        />
      )}
    </div>
  );
}
