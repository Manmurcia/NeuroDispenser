import { useEffect, useState } from "react";
import { FileText, Download, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getPatients } from "../../../services/patients";
import { getLogs } from "../../../services/logs";

export default function DoctorReports() {
  const [patientComparison, setPatientComparison] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState<"week" | "month" | "all">("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [patientsData, logsData] = await Promise.all([getPatients(), getLogs()]);

      const cutoffDate = new Date();
      if (dateRange === "week") {
        cutoffDate.setDate(cutoffDate.getDate() - 7);
      } else if (dateRange === "month") {
        cutoffDate.setMonth(cutoffDate.getMonth() - 1);
      }

      const logsArray = logsData || [];
      const filteredLogs = dateRange === "all" ? logsArray : logsArray.filter((log: any) => new Date(log.createdAt) >= cutoffDate);

      const comparison = (patientsData || []).map((patient: any, index: number) => {
        const patientLogs = filteredLogs.filter(
          (log: any) => log.patientId === patient.id
        );
        const dispensed = patientLogs.filter((l: any) => l.status === "dispensed").length;
        const missed = patientLogs.filter((l: any) => l.status === "missed").length;
        const total = dispensed + missed;
        const adherence = total > 0 ? Math.round((dispensed / total) * 100) : 0;

        return {
          id: `patient-${index}`,
          name: patient.name.length > 15 ? patient.name.substring(0, 15) + "..." : patient.name,
          fullName: patient.name,
          adherencia: adherence,
          dispensadas: dispensed,
          omitidas: missed,
          total,
          stage: patient.alzheimerStage,
        };
      });

      setPatientComparison(comparison.sort((a, b) => b.adherencia - a.adherencia));
    } catch (error) {
      console.error("Error fetching report data:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const reportContent = `
REPORTE COMPARATIVO DE ADHERENCIA
Generado: ${new Date().toLocaleString("es-ES")}
Periodo: ${dateRange === "week" ? "Última Semana" : dateRange === "month" ? "Último Mes" : "Todo el Periodo"}

COMPARATIVA POR PACIENTE
========================
${patientComparison
  .map(
    (p, i) =>
      `${i + 1}. ${p.fullName}
   - Adherencia: ${p.adherencia}%
   - Dosis Dispensadas: ${p.dispensadas}
   - Dosis Omitidas: ${p.omitidas}
   - Total de Dosis: ${p.total}
   - Fase: ${p.stage}`
  )
  .join("\n\n")}

RESUMEN ESTADÍSTICO
===================
Promedio de Adherencia: ${
      patientComparison.length > 0
        ? Math.round(
            patientComparison.reduce((acc, p) => acc + p.adherencia, 0) /
              patientComparison.length
          )
        : 0
    }%
Pacientes con adherencia >= 80%: ${
      patientComparison.filter((p) => p.adherencia >= 80).length
    }
Pacientes con adherencia < 60%: ${
      patientComparison.filter((p) => p.adherencia < 60).length
    }
    `.trim();

    const blob = new Blob([reportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte-comparativo-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const averageAdherence =
    patientComparison.length > 0
      ? Math.round(
          patientComparison.reduce((acc, p) => acc + p.adherencia, 0) /
            patientComparison.length
        )
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Generando reportes...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reportes Comparativos</h1>
          <p className="text-gray-500 mt-1">
            Comparación de adherencia entre pacientes
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="week">Última Semana</option>
            <option value="month">Último Mes</option>
            <option value="all">Todo el Periodo</option>
          </select>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            Exportar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Total Pacientes</h3>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {patientComparison.length}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">
              Adherencia Promedio
            </h3>
            <FileText className="w-5 h-5 text-blue-500" />
          </div>
          <p
            className={`text-3xl font-bold ${
              averageAdherence >= 80
                ? "text-green-600"
                : averageAdherence >= 60
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            {averageAdherence}%
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Adherencia ≥ 80%</h3>
            <FileText className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {patientComparison.filter((p) => p.adherencia >= 80).length}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {patientComparison.length > 0
              ? Math.round(
                  (patientComparison.filter((p) => p.adherencia >= 80).length /
                    patientComparison.length) *
                    100
                )
              : 0}
            % del total
          </p>
        </div>
      </div>

      {patientComparison.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay datos para mostrar
          </h3>
          <p className="text-gray-500">
            Los reportes se generarán cuando haya pacientes con datos registrados
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Comparativa de Adherencia por Paciente
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={patientComparison}>
                <CartesianGrid strokeDasharray="3 3" key="reports-grid" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} key="reports-xaxis" />
                <YAxis domain={[0, 100]} key="reports-yaxis" />
                <Tooltip
                  key="reports-tooltip"
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200">
                          <p className="font-semibold text-gray-900">{data.fullName}</p>
                          <p className="text-sm text-gray-600">
                            Adherencia: <span className="font-medium">{data.adherencia}%</span>
                          </p>
                          <p className="text-sm text-gray-600">
                            Dispensadas: <span className="font-medium">{data.dispensadas}</span>
                          </p>
                          <p className="text-sm text-gray-600">
                            Omitidas: <span className="font-medium">{data.omitidas}</span>
                          </p>
                          <p className="text-sm text-gray-600">
                            Fase: <span className="font-medium capitalize">{data.stage}</span>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend key="reports-legend" />
                <Bar
                  dataKey="adherencia"
                  fill="#9333ea"
                  name="Adherencia %"
                  key="reports-bar-adherencia"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Detalle por Paciente
              </h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Posición
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Paciente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fase
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Adherencia
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dispensadas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Omitidas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {patientComparison.map((patient, index) => (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-gray-900">#{index + 1}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-900">{patient.fullName}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
                          patient.stage === "leve"
                            ? "bg-green-100 text-green-700"
                            : patient.stage === "moderado"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {patient.stage}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 w-20">
                          <div
                            className={`h-2 rounded-full ${
                              patient.adherencia >= 80
                                ? "bg-green-500"
                                : patient.adherencia >= 60
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${patient.adherencia}%` }}
                          />
                        </div>
                        <span
                          className={`font-semibold ${
                            patient.adherencia >= 80
                              ? "text-green-600"
                              : patient.adherencia >= 60
                              ? "text-yellow-600"
                              : "text-red-600"
                          }`}
                        >
                          {patient.adherencia}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">
                      {patient.dispensadas}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-red-600 font-medium">
                      {patient.omitidas}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">
                      {patient.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
