import { useEffect, useState } from "react";
import { Bell, X, Clock, Calendar, Filter } from "lucide-react";
import { subscribeToActiveAlerts, dismissAlert as dismissAlertService, Alert as AlertType } from "../../../services/alerts";
import { toast } from "sonner";

export default function DoctorAlerts() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeToActiveAlerts((data) => {
      setAlerts(data as AlertType[]);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const dismissAlert = async (id: string) => {
    try {
      await dismissAlertService(id);
      toast.success("Alerta atendida");
    } catch (error) {
      console.error("Error dismissing alert:", error);
      toast.error("Error al atender la alerta");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-l-red-500 bg-red-50";
      case "medium":
        return "border-l-yellow-500 bg-yellow-50";
      default:
        return "border-l-blue-500 bg-blue-50";
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === "all") return true;
    return alert.priority === filter;
  });

  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return (
      priorityOrder[a.priority as keyof typeof priorityOrder] -
      priorityOrder[b.priority as keyof typeof priorityOrder]
    );
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Centro de Alertas</h1>
        <p className="text-gray-500 mt-1">
          Gestión centralizada de todas las alertas del sistema
        </p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "all"
              ? "bg-purple-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <Filter className="w-4 h-4" />
          Todas ({alerts.length})
        </button>
        <button
          onClick={() => setFilter("high")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "high"
              ? "bg-red-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Prioridad Alta ({alerts.filter((a) => a.priority === "high").length})
        </button>
        <button
          onClick={() => setFilter("medium")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "medium"
              ? "bg-yellow-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Prioridad Media ({alerts.filter((a) => a.priority === "medium").length})
        </button>
        <button
          onClick={() => setFilter("low")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "low"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Prioridad Baja ({alerts.filter((a) => a.priority === "low").length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Cargando alertas...</div>
        </div>
      ) : sortedAlerts.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Bell className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filter === "all" ? "No hay alertas activas" : `No hay alertas de prioridad ${filter}`}
          </h3>
          <p className="text-gray-500">
            Las alertas aparecerán aquí cuando se generen en el sistema
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white rounded-lg shadow-md border-l-4 p-6 ${getPriorityColor(
                alert.priority
              )}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Bell className="w-5 h-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">
                      {alert.title}
                    </h3>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        alert.priority === "high"
                          ? "bg-red-100 text-red-700"
                          : alert.priority === "medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {alert.priority === "high"
                        ? "Prioridad Alta"
                        : alert.priority === "medium"
                        ? "Prioridad Media"
                        : "Prioridad Baja"}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        alert.type === "medication"
                          ? "bg-blue-100 text-blue-700"
                          : alert.type === "stock"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {alert.type === "medication"
                        ? "Medicación"
                        : alert.type === "stock"
                        ? "Inventario"
                        : "Sistema"}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-3">{alert.message}</p>

                  <div className="flex flex-wrap gap-3 text-sm">
                    {alert.patientName && (
                      <div className="bg-white px-3 py-1 rounded-lg border border-gray-200">
                        <span className="text-gray-500">Paciente:</span>{" "}
                        <span className="font-medium text-gray-900">
                          {alert.patientName}
                        </span>
                      </div>
                    )}
                    {alert.medicationName && (
                      <div className="bg-white px-3 py-1 rounded-lg border border-gray-200">
                        <span className="text-gray-500">Medicamento:</span>{" "}
                        <span className="font-medium text-gray-900">
                          {alert.medicationName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.createdAt).toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(alert.createdAt).toLocaleDateString("es-ES")}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="ml-4 p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Atender alerta"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
