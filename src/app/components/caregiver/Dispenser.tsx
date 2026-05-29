import { useEffect, useState } from "react";
import { Battery, BatteryCharging, Package, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { ref, onValue } from "firebase/database";
import { rtdb } from "../../../config/firebase";
import { getPatients } from "../../../services/patients";

interface Compartment {
  id: number;
  medication: string;
  quantity: number;
  capacity: number;
  nextDispense: string;
  status: "ready" | "low" | "empty" | "available";
}

interface DeviceStatus {
  online: boolean;
  battery: number;
  charging: boolean;
  lastSync: string;
  compartments: Compartment[];
}

const DEFAULT_STATUS: DeviceStatus = {
  online: false,
  battery: 0,
  charging: false,
  lastSync: new Date().toISOString(),
  compartments: [],
};

export default function Dispenser() {
  const [status, setStatus] = useState<DeviceStatus>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: (() => void) | null = null;

    // Tomar el primer paciente de Firestore y escuchar su dispensador en RTDB
    getPatients().then((patients) => {
      if (!patients || patients.length === 0) {
        setLoading(false);
        return;
      }

      const patientId = patients[0].id;
      const dispenserRef = ref(rtdb, `dispensadores/${patientId}`);

      unsub = onValue(dispenserRef, (snap) => {
        if (snap.exists()) {
          const data = snap.val();
          // RTDB puede devolver compartments como objeto o array
          const raw = data.compartments;
          const compartments: Compartment[] = Array.isArray(raw)
            ? raw
            : Object.values(raw || {});

          setStatus({
            online:      data.online   ?? false,
            battery:     data.battery  ?? 0,
            charging:    data.charging ?? false,
            lastSync:    data.lastSync ?? new Date().toISOString(),
            compartments,
          });
        }
        setLoading(false);
      });
    });

    return () => { if (unsub) unsub(); };
  }, []);

  const getBatteryColor = () => {
    if (status.battery > 50) return "bg-green-500";
    if (status.battery > 20) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getCompartmentInfo = (s: string) => {
    switch (s) {
      case "ready":     return { icon: <CheckCircle className="w-5 h-5 text-green-500" />,  bg: "bg-green-50 border-green-200",   text: "Listo"       };
      case "low":       return { icon: <AlertCircle className="w-5 h-5 text-yellow-500" />, bg: "bg-yellow-50 border-yellow-200", text: "Bajo"        };
      case "empty":     return { icon: <AlertCircle className="w-5 h-5 text-red-500" />,    bg: "bg-red-50 border-red-200",       text: "Vacío"       };
      default:          return { icon: <Package     className="w-5 h-5 text-gray-400" />,   bg: "bg-gray-50 border-gray-200",     text: "Disponible"  };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Cargando estado del dispensador...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Estado del Dispensador</h1>
        <p className="text-gray-500 mt-1">Monitor en tiempo real del dispositivo</p>
      </div>

      {/* Tarjetas de estado */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Conexión */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Conexión</h3>
            <div className={`w-3 h-3 rounded-full ${status.online ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
          </div>
          <p className="text-2xl font-bold text-gray-900">{status.online ? "En Línea" : "Desconectado"}</p>
          <p className="text-sm text-gray-500 mt-2">
            Última sincronización: {new Date(status.lastSync).toLocaleTimeString("es-ES")}
          </p>
        </div>

        {/* Batería */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Batería</h3>
            {status.charging
              ? <BatteryCharging className="w-8 h-8 text-green-500" />
              : <Battery         className="w-8 h-8 text-blue-500"  />}
          </div>
          <div className="flex items-end gap-2 mb-2">
            <p className="text-2xl font-bold text-gray-900">{status.battery}%</p>
            {status.charging && <span className="text-sm text-green-600 mb-1">Cargando</span>}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div className={`h-full ${getBatteryColor()} transition-all duration-300`}
              style={{ width: `${status.battery}%` }} />
          </div>
        </div>

        {/* Compartimentos */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Compartimentos</h3>
            <Package className="w-8 h-8 text-blue-500" />
          </div>
          <div className="flex items-end gap-2">
            <p className="text-2xl font-bold text-gray-900">
              {status.compartments.filter(c => c.status === "ready").length}/{status.compartments.length}
            </p>
            <span className="text-sm text-gray-500 mb-1">Listos</span>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {status.compartments.filter(c => c.status === "empty").length} vacíos,{" "}
            {status.compartments.filter(c => c.status === "low").length} con bajo stock
          </p>
        </div>
      </div>

      {/* Lista de compartimentos */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Estado de Compartimentos</h2>
        </div>

        {status.compartments.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No hay datos del dispensador. Verifica la conexión o los datos en Realtime Database.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {status.compartments.map((c) => {
              const info = getCompartmentInfo(c.status);
              const fill = c.capacity > 0 ? (c.quantity / c.capacity) * 100 : 0;

              return (
                <div key={c.id} className={`p-6 border-l-4 ${info.bg}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="bg-white p-3 rounded-lg shadow-sm">
                        <span className="text-2xl font-bold text-gray-900">{c.id}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{c.medication}</h3>
                          {info.icon}
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-gray-500">Cantidad</p>
                            <p className="text-lg font-semibold text-gray-900">{c.quantity} / {c.capacity}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Próxima Dispensación</p>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <p className="text-lg font-semibold text-gray-900">{c.nextDispense}</p>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-white rounded-full h-2 overflow-hidden shadow-inner">
                          <div className={`h-full transition-all duration-300 ${
                            c.status === "ready"  ? "bg-green-500"  :
                            c.status === "low"    ? "bg-yellow-500" :
                            c.status === "empty"  ? "bg-red-500"    : "bg-gray-300"
                          }`} style={{ width: `${fill}%` }} />
                        </div>
                      </div>
                    </div>
                    <span className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                      c.status === "ready"  ? "bg-green-100 text-green-800"   :
                      c.status === "low"    ? "bg-yellow-100 text-yellow-800" :
                      c.status === "empty"  ? "bg-red-100 text-red-800"       :
                                              "bg-gray-100 text-gray-800"
                    }`}>
                      {info.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}