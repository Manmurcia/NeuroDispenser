import { useEffect, useState } from "react";
import { Clock, CheckCircle, XCircle, TrendingUp, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getSchedules } from "../../../services/schedules";
import { getLogs } from "../../../services/logs";
import { fetchAlerts } from "../../../services/alerts";

export default function CaregiverHome() {
  const [stats, setStats] = useState({
    todayDispensed: 0,
    todayMissed: 0,
    nextDose: null as any,
    adherenceRate: 0,
  });
  const [upcomingDoses, setUpcomingDoses] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const [schedulesData, logsData, alertsData] = await Promise.all([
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
        };
      });

      const total = todayLogs.length;
      const dispensed = todayLogs.filter((l: any) => l.status === "dispensed").length;

      setStats({
        todayDispensed: dispensed,
        todayMissed: todayLogs.filter((l: any) => l.status === "missed").length,
        nextDose: upcoming[0] || null,
        adherenceRate: total > 0 ? Math.round((dispensed / total) * 100) : 0,
      });

      setUpcomingDoses(upcoming);
      setWeeklyData(weeklyStats);
      setRecentAlerts((alertsData || []).filter((a: any) => !a.dismissed).slice(0, 3));
    } catch (error) {
      console.error("Error fetching home data:", error);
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
        <h1 className="text-3xl font-bold text-gray-900">Inicio</h1>
        <p className="text-gray-500 mt-1">
          {new Date().toLocaleDateString("es-ES", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
            <h3 className="text-sm font-medium text-gray-500">Omitidas</h3>
            <XCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.todayMissed}</p>
          <p className="text-sm text-gray-500 mt-1">Requieren atención</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">Adherencia</h3>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.adherenceRate}%</p>
          <p className="text-sm text-gray-500 mt-1">Tasa de cumplimiento</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Próximas Tomas
          </h2>
          {upcomingDoses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay tomas programadas para hoy
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingDoses.map((dose, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {dose.medicationName}
                      </p>
                      <p className="text-sm text-gray-500">{dose.patientName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-blue-600">{dose.time}</p>
                    <p className="text-xs text-gray-500">{dose.dosage}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Adherencia Semanal
          </h2>
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" key="caregiver-grid" />
                <XAxis dataKey="date" key="caregiver-xaxis" />
                <YAxis domain={[0, 100]} key="caregiver-yaxis" />
                <Tooltip key="caregiver-tooltip" />
                <Line
                  type="monotone"
                  dataKey="adherencia"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6", r: 4 }}
                  key="caregiver-line-adherencia"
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
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Alertas Recientes
        </h2>
        {recentAlerts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hay alertas activas</p>
        ) : (
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200"
              >
                <Calendar className="w-5 h-5 text-yellow-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{alert.title}</p>
                  <p className="text-sm text-gray-500">{alert.message}</p>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(alert.createdAt).toLocaleTimeString("es-ES", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
