import { useEffect, useState } from "react";
import { Clock, CheckCircle, XCircle, Filter } from "lucide-react";
import { getLogs } from "../../../services/logs";

interface Log {
  id: string;
  patientName: string;
  medicationName: string;
  status: "dispensed" | "missed";
  createdAt: string;
}

export default function History() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [filter, setFilter] = useState<"all" | "dispensed" | "missed">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await getLogs();
      setLogs(data || []);
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (filter === "all") return true;
    return log.status === filter;
  });

  const sortedLogs = [...filteredLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Historial de Tomas</h1>
        <p className="text-gray-500 mt-1">Registro completo de dispensaciones</p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <Filter className="w-4 h-4" />
          Todas ({logs.length})
        </button>
        <button
          onClick={() => setFilter("dispensed")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "dispensed"
              ? "bg-green-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Dispensadas ({logs.filter((l) => l.status === "dispensed").length})
        </button>
        <button
          onClick={() => setFilter("missed")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "missed"
              ? "bg-red-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <XCircle className="w-4 h-4" />
          Omitidas ({logs.filter((l) => l.status === "missed").length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Cargando historial...</div>
        </div>
      ) : sortedLogs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay registros
          </h3>
          <p className="text-gray-500">
            El historial se mostrará cuando se registren dispensaciones
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Fecha y Hora
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Paciente
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Medicamento
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sortedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="font-medium">
                          {new Date(log.createdAt).toLocaleDateString("es-ES")}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(log.createdAt).toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {log.patientName}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{log.medicationName}</td>
                  <td className="px-6 py-4">
                    {log.status === "dispensed" ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircle className="w-4 h-4" />
                        Dispensada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        <XCircle className="w-4 h-4" />
                        Omitida
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
