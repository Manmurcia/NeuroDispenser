import { useEffect, useState } from "react";
import { User, TrendingUp, Calendar, UserCircle, Plus } from "lucide-react";
import { getPatients } from "../../../services/patients";
import { getLogs } from "../../../services/logs";
import { Link } from "react-router-dom";

interface Patient {
  id: string;
  name: string;
  age: number;
  alzheimerStage: string;
  emergencyContact: string;
  createdAt: string;
}

export default function DoctorPatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientsWithStats, setPatientsWithStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatientsWithStats();
  }, []);

  const fetchPatientsWithStats = async () => {
    try {
      setLoading(true);
      const [patientsData, logsData] = await Promise.all([getPatients(), getLogs()]);

      const patientsWithAdherence = (patientsData || []).map((patient: Patient) => {
        const patientLogs = (logsData || []).filter(
          (log: any) => log.patientId === patient.id
        );
        const dispensed = patientLogs.filter((l: any) => l.status === "dispensed").length;
        const total = patientLogs.length;
        const adherence = total > 0 ? Math.round((dispensed / total) * 100) : 0;

        return {
          ...patient,
          adherence,
          totalDoses: total,
        };
      });

      setPatientsWithStats(patientsWithAdherence);
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage.toLowerCase()) {
      case "leve":
        return "bg-green-100 text-green-700";
      case "moderado":
        return "bg-yellow-100 text-yellow-700";
      case "avanzado":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getAdherenceColor = (adherence: number) => {
    if (adherence >= 80) return "text-green-600";
    if (adherence >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Cargando pacientes...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Pacientes</h1>
          <p className="text-gray-500 mt-1">
            Vista detallada de todos los pacientes bajo tratamiento
          </p>
        </div>
        <Link
          to="/doctor/patients/manage"
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Gestionar Pacientes
        </Link>
      </div>

      {patientsWithStats.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <User className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay pacientes registrados
          </h3>
          <p className="text-gray-500 mb-6">
            Comience agregando pacientes al sistema
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {patientsWithStats.map((patient) => (
            <div
              key={patient.id}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow p-6 border-t-4 border-purple-500"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-100 p-3 rounded-full">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">
                      {patient.name}
                    </h3>
                    <p className="text-sm text-gray-500">{patient.age} años</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Fase Alzheimer:</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${getStageColor(
                      patient.alzheimerStage
                    )}`}
                  >
                    {patient.alzheimerStage}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Adherencia:</span>
                  <div className="flex items-center gap-2">
                    <TrendingUp
                      className={`w-4 h-4 ${getAdherenceColor(patient.adherence)}`}
                    />
                    <span
                      className={`text-lg font-bold ${getAdherenceColor(
                        patient.adherence
                      )}`}
                    >
                      {patient.adherence}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      patient.adherence >= 80
                        ? "bg-green-500"
                        : patient.adherence >= 60
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${patient.adherence}%` }}
                  />
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <UserCircle className="w-4 h-4" />
                    <span className="font-medium">Cuidador:</span>
                    <span>{patient.emergencyContact}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  <span>
                    Desde {new Date(patient.createdAt).toLocaleDateString("es-ES")}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500">
                  <span className="font-medium">Total de dosis:</span> {patient.totalDoses}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
