import { useEffect, useState } from "react";
import { Users, Clock, CheckCircle, XCircle, TrendingUp, Bell } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getPatients } from "../../../services/patients";
import { getSchedules } from "../../../services/schedules";
import { getLogs } from "../../../services/logs";
import { fetchAlerts } from "../../../services/alerts";

export default function DoctorHome() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayDispensed: 0,
    todayMissed: 0,
    globalAdherence: 0,
    activeSchedules: 0,
  });
  const [upcomingDoses, setUpcomingDoses] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [patientsData, schedulesData, logsData, alertsData] = await Promise.all([
        getPatients(),
        getSchedules(),
        getLogs(),
        fetchAlerts(),
      ]);

      const today = new Date().toISOString().split("T")[0];
      const todayLogs = (logsData || []).filter((log: any) =>
        log.createdAt?.startsWith(today)
      );

      const activeSchedules = (schedulesData || []).filter((s: any) => s.active) || [];
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

      const upcoming = activeSchedules
        .flatMap((schedule: any) =>
          schedule.times.map((time: string) => ({
            ...schedule,
            time,
          }))
        )
        .filter((dose: any) => dose.time >= currentTime)
        .sort((a: any, b: any) => a.time.localeCompare(b.time))
        .slice(0, 5);

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split("T")[0];
      });

      const weeklyStats = last7Days.map((date, index) => {
        const dayLogs = (logsData || []).filter((log: any) =>
          log.createdAt?.startsWith(date)
        );
        const dispensed = dayLogs.filter((l: any) => l.status === "dispensed").length;
        const missed = dayLogs.filter((l: any) => l.status === "missed").length;
        const total = dispensed + missed;
        return {
          id: `day-${index}`,
          date: new Date(date).toLocaleDateString("es-ES", { weekday: "short" }),
          adherencia: total > 0 ? Math.round((dispensed / total) * 100) : 0,
          dispensadas: dispensed,
          omitidas: missed,
        };
      });

      const allLogs = logsData || [];
      const totalDispensed = allLogs.filter((l: any) => l.status === "dispensed").length;
      const totalLogs = allLogs.length;
      const globalAdherence = totalLogs > 0 ? Math.round((totalDispensed / totalLogs) * 100) : 0;

      setStats({
        totalPatients: (patientsData || []).length || 0,
        todayDispensed: todayLogs.filter((l: any) => l.status === "dispensed").length,
        todayMissed: todayLogs.filter((l: any) => l.status === "missed").length,
        globalAdherence,
        activeSchedules: activeSchedules.length,
      });

      setUpcomingDoses(upcoming);
      setWeeklyData(weeklyStats);
      setRecentAlerts((alertsData || []).filter((a: any) => !a.dismissed).slice(0, 4));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Panel Médico</h1>
        <p className="text-gray-500 mt-1">
          Vista general del sistema de dispensación
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Total Pacientes</h3>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalPatients}</p>
          <p className="text-sm text-gray-500 mt-1">Bajo tratamiento</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Dosis Hoy</h3>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.todayDispensed}</p>
          <p className="text-sm text-gray-500 mt-1">Dispensadas correctamente</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Omitidas Hoy</h3>
            <XCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.todayMissed}</p>
          <p className="text-sm text-gray-500 mt-1">Requieren atención</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Adherencia Global</h3>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.globalAdherence}%</p>
          <p className="text-sm text-gray-500 mt-1">Todos los pacientes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Próximas Dispensaciones
          </h2>
          {upcomingDoses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay dispensaciones programadas
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingDoses.map((dose, idx) => (
                <div
                  key={`dose-${idx}-${dose.scheduleId}`}
                  className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-200"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {dose.medicationName}
                      </p>
                      <p className="text-sm text-gray-500">{dose.patientName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-purple-600">{dose.time}</p>
                    <p className="text-xs text-gray-500">{dose.dosage}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Tendencia Semanal
          </h2>
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" key="doctor-grid" />
                <XAxis dataKey="date" key="doctor-xaxis" />
                <YAxis domain={[0, 100]} key="doctor-yaxis" />
                <Tooltip key="doctor-tooltip" />
                <Line
                  type="monotone"
                  dataKey="adherencia"
                  stroke="#9333ea"
                  strokeWidth={2}
                  dot={{ fill: "#9333ea", r: 4 }}
                  name="Adherencia %"
                  key="doctor-line-adherencia"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-gray-500">
              No hay datos suficientes
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-red-500" />
          <h2 className="text-lg font-semibold text-gray-900">
            Alertas Recientes
          </h2>
          {recentAlerts.length > 0 && (
            <span className="ml-auto bg-red-100 text-red-700 text-xs font-medium px-2 py-1 rounded-full">
              {recentAlerts.length} activas
            </span>
          )}
        </div>
        {recentAlerts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hay alertas activas</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 bg-yellow-50 rounded-lg border border-yellow-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">
                      {alert.title}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">{alert.message}</p>
                    {alert.patientName && (
                      <p className="text-xs text-gray-500 mt-1">
                        Paciente: {alert.patientName}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ml-2 ${
                      alert.priority === "high"
                        ? "bg-red-100 text-red-700"
                        : alert.priority === "medium"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {alert.priority === "high"
                      ? "Alta"
                      : alert.priority === "medium"
                      ? "Media"
                      : "Baja"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
