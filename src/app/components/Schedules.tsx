import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Clock, Play, Pause } from "lucide-react";
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from "../../services/schedules";
import { getPatients } from "../../services/patients";
import { getMedications } from "../../services/medications";

interface Schedule {
  id: string;
  patientId: string;
  patientName: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  times: string[];
  startDate: string;
  endDate?: string;
  active: boolean;
  notes: string;
  createdAt: string;
}

export default function Schedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [medications, setMedications] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    patientId: "",
    medicationId: "",
    dosage: "",
    frequency: "daily",
    times: ["08:00"],
    startDate: "",
    endDate: "",
    active: true,
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schedulesData, patientsData, medicationsData] = await Promise.all([
        getSchedules(),
        getPatients(),
        getMedications(),
      ]);

      setSchedules(schedulesData || []);
      setPatients(patientsData || []);
      setMedications(medicationsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const patient = patients.find((p) => p.id === formData.patientId);
    const medication = medications.find((m) => m.id === formData.medicationId);

    if (!patient || !medication) return;

    try {
      const payload = {
        ...formData,
        patientName: patient.name,
        medicationName: medication.name,
      };

      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, payload);
        await fetchData();
        resetForm();
      } else {
        await createSchedule(payload);
        await fetchData();
        resetForm();
      }
    } catch (error) {
      console.error("Error saving schedule:", error);
    }
  };

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      patientId: schedule.patientId,
      medicationId: schedule.medicationId,
      dosage: schedule.dosage,
      frequency: schedule.frequency,
      times: schedule.times,
      startDate: schedule.startDate,
      endDate: schedule.endDate || "",
      active: schedule.active,
      notes: schedule.notes || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar este horario?")) return;

    try {
      await deleteSchedule(id);
      await fetchData();
    } catch (error) {
      console.error("Error deleting schedule:", error);
    }
  };

  const toggleActive = async (schedule: Schedule) => {
    try {
      await updateSchedule(schedule.id, { ...schedule, active: !schedule.active });
      await fetchData();
    } catch (error) {
      console.error("Error toggling schedule:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: "",
      medicationId: "",
      dosage: "",
      frequency: "daily",
      times: ["08:00"],
      startDate: "",
      endDate: "",
      active: true,
      notes: "",
    });
    setEditingSchedule(null);
    setShowForm(false);
  };

  const addTime = () => {
    setFormData({ ...formData, times: [...formData.times, "12:00"] });
  };

  const removeTime = (index: number) => {
    setFormData({
      ...formData,
      times: formData.times.filter((_, i) => i !== index),
    });
  };

  const updateTime = (index: number, value: string) => {
    const newTimes = [...formData.times];
    newTimes[index] = value;
    setFormData({ ...formData, times: newTimes });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Horarios de Dispensación</h1>
          <p className="text-gray-500 mt-1">
            Programe los horarios de medicación para cada paciente
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          disabled={patients.length === 0 || medications.length === 0}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          Nuevo Horario
        </button>
      </div>

      {(patients.length === 0 || medications.length === 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800">
            Necesita agregar al menos un paciente y un medicamento antes de crear horarios
          </p>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingSchedule ? "Editar Horario" : "Nuevo Horario"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Paciente *
                  </label>
                  <select
                    required
                    value={formData.patientId}
                    onChange={(e) =>
                      setFormData({ ...formData, patientId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Seleccione un paciente</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Medicamento *
                  </label>
                  <select
                    required
                    value={formData.medicationId}
                    onChange={(e) =>
                      setFormData({ ...formData, medicationId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Seleccione un medicamento</option>
                    {medications.map((med) => (
                      <option key={med.id} value={med.id}>
                        {med.name} ({med.dosage} {med.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dosis *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                    placeholder="ej: 1 tableta"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Frecuencia *
                  </label>
                  <select
                    required
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="daily">Diario</option>
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensual</option>
                    <option value="as-needed">Según necesidad</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Inicio *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Fin (opcional)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horarios de Dispensación *
                </label>
                <div className="space-y-2">
                  {formData.times.map((time, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="time"
                        required
                        value={time}
                        onChange={(e) => updateTime(index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      {formData.times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTime(index)}
                          className="px-3 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addTime}
                    className="text-purple-600 text-sm hover:underline"
                  >
                    + Agregar otro horario
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notas
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) =>
                    setFormData({ ...formData, active: e.target.checked })
                  }
                  className="w-4 h-4 text-purple-600"
                />
                <label htmlFor="active" className="text-sm text-gray-700">
                  Activar horario inmediatamente
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {editingSchedule ? "Guardar Cambios" : "Crear Horario"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Cargando horarios...</div>
        </div>
      ) : schedules.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay horarios programados
          </h3>
          <p className="text-gray-500 mb-6">
            Comience creando un horario de dispensación para un paciente
          </p>
          {patients.length > 0 && medications.length > 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Agregar Horario
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schedules.map((schedule) => (
            <div
              key={schedule.id}
              className={`bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow ${
                schedule.active ? "border-l-4 border-purple-500" : "opacity-60"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900">
                      {schedule.patientName}
                    </h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        schedule.active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {schedule.active ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{schedule.medicationName}</p>
                </div>
                <button
                  onClick={() => toggleActive(schedule)}
                  className={`p-2 rounded-lg ${
                    schedule.active
                      ? "bg-gray-100 hover:bg-gray-200"
                      : "bg-green-100 hover:bg-green-200"
                  }`}
                >
                  {schedule.active ? (
                    <Pause className="w-4 h-4 text-gray-700" />
                  ) : (
                    <Play className="w-4 h-4 text-green-700" />
                  )}
                </button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Dosis:</span>
                  <span className="font-medium">{schedule.dosage}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Frecuencia:</span>
                  <span className="font-medium capitalize">{schedule.frequency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Horarios:</span>
                  <span className="font-medium">{schedule.times.join(", ")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Periodo:</span>
                  <span className="font-medium">
                    {new Date(schedule.startDate).toLocaleDateString("es-ES")}
                    {schedule.endDate &&
                      ` - ${new Date(schedule.endDate).toLocaleDateString("es-ES")}`}
                  </span>
                </div>
              </div>

              {schedule.notes && (
                <p className="text-sm text-gray-500 mb-4 p-2 bg-gray-50 rounded">
                  {schedule.notes}
                </p>
              )}

              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleEdit(schedule)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(schedule.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
