import { useEffect, useState } from "react";
import { Bell, X, Clock, Calendar } from "lucide-react";
import { subscribeToActiveAlerts, dismissAlert as dismissAlertService, Alert as AlertType } from "../../../services/alerts";
import { toast } from "sonner";

export default function CaregiverAlerts() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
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
      toast.success("Alerta descartada");
    } catch (error) {
      console.error("Error dismissing alert:", error);
      toast.error("Error al descartar la alerta");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":   return "border-l-red-500 bg-red-50";
      case "medium": return "border-l-yellow-500 bg-yellow-50";
      default:       return "border-l-blue-500 bg-blue-50";
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Centro de Alertas</h1>
        <p className="text-gray-500 mt-1">Gestiona las notificaciones del sistema</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Cargando alertas...</div>
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Bell className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay alertas activas</h3>
          <p className="text-gray-500">Las notificaciones aparecerán aquí cuando se generen</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className={`bg-white rounded-lg shadow-md border-l-4 p-6 ${getPriorityColor(alert.priority)}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Bell className="w-5 h-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      alert.priority === "high"   ? "bg-red-100 text-red-700" :
                      alert.priority === "medium" ? "bg-yellow-100 text-yellow-700" :
                                                    "bg-blue-100 text-blue-700"
                    }`}>
                      {alert.priority === "high" ? "Alta" : alert.priority === "medium" ? "Media" : "Baja"}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-3">{alert.message}</p>
                  {alert.patientName && (
                    <p className="text-sm text-gray-500 mb-3">Paciente: {alert.patientName}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(alert.createdAt).toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" })}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissAlert(alert.id)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 transition-colors"
                  aria-label="Descartar alerta"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
