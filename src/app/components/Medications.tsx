import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Pill, AlertCircle } from "lucide-react";
import { getMedications, createMedication, updateMedication, deleteMedication } from "../../services/medications";

interface Medication {
  id: string;
  name: string;
  activeIngredient: string;
  dosage: string;
  unit: string;
  type: string;
  sideEffects: string;
  contraindications: string;
  stockQuantity: number;
  minStockAlert: number;
  createdAt: string;
}

export default function Medications() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    activeIngredient: "",
    dosage: "",
    unit: "mg",
    type: "tableta",
    sideEffects: "",
    contraindications: "",
    stockQuantity: "",
    minStockAlert: "",
  });

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      setLoading(true);
      const data = await getMedications();
      setMedications(data || []);
    } catch (error) {
      console.error("Error fetching medications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        stockQuantity: parseInt(formData.stockQuantity),
        minStockAlert: parseInt(formData.minStockAlert),
      };

      if (editingMedication) {
        await updateMedication(editingMedication.id, payload);
        await fetchMedications();
        resetForm();
      } else {
        await createMedication(payload);
        await fetchMedications();
        resetForm();
      }
    } catch (error) {
      console.error("Error saving medication:", error);
    }
  };

  const handleEdit = (medication: Medication) => {
    setEditingMedication(medication);
    setFormData({
      name: medication.name,
      activeIngredient: medication.activeIngredient,
      dosage: medication.dosage,
      unit: medication.unit,
      type: medication.type,
      sideEffects: medication.sideEffects || "",
      contraindications: medication.contraindications || "",
      stockQuantity: medication.stockQuantity.toString(),
      minStockAlert: medication.minStockAlert.toString(),
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar este medicamento?")) return;

    try {
      await deleteMedication(id);
      await fetchMedications();
    } catch (error) {
      console.error("Error deleting medication:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      activeIngredient: "",
      dosage: "",
      unit: "mg",
      type: "tableta",
      sideEffects: "",
      contraindications: "",
      stockQuantity: "",
      minStockAlert: "",
    });
    setEditingMedication(null);
    setShowForm(false);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Medicamentos</h1>
          <p className="text-gray-500 mt-1">Administre el inventario de medicamentos</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nuevo Medicamento
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingMedication ? "Editar Medicamento" : "Nuevo Medicamento"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre Comercial *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Principio Activo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.activeIngredient}
                    onChange={(e) =>
                      setFormData({ ...formData, activeIngredient: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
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
                    placeholder="ej: 500"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unidad *
                  </label>
                  <select
                    required
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="mg">mg (miligramos)</option>
                    <option value="g">g (gramos)</option>
                    <option value="ml">ml (mililitros)</option>
                    <option value="mcg">mcg (microgramos)</option>
                    <option value="UI">UI (unidades internacionales)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="tableta">Tableta</option>
                    <option value="capsula">Cápsula</option>
                    <option value="jarabe">Jarabe</option>
                    <option value="inyectable">Inyectable</option>
                    <option value="gotas">Gotas</option>
                    <option value="parche">Parche</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock Actual *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) =>
                      setFormData({ ...formData, stockQuantity: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alerta Stock Mínimo *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.minStockAlert}
                    onChange={(e) =>
                      setFormData({ ...formData, minStockAlert: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Efectos Secundarios
                </label>
                <textarea
                  value={formData.sideEffects}
                  onChange={(e) =>
                    setFormData({ ...formData, sideEffects: e.target.value })
                  }
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraindicaciones
                </label>
                <textarea
                  value={formData.contraindications}
                  onChange={(e) =>
                    setFormData({ ...formData, contraindications: e.target.value })
                  }
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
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
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingMedication ? "Guardar Cambios" : "Crear Medicamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Cargando medicamentos...</div>
        </div>
      ) : medications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Pill className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay medicamentos registrados
          </h3>
          <p className="text-gray-500 mb-6">
            Comience agregando su primer medicamento al inventario
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Agregar Medicamento
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {medications.map((med) => {
            const isLowStock = med.stockQuantity <= med.minStockAlert;
            return (
              <div
                key={med.id}
                className={`bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow ${
                  isLowStock ? "border-2 border-red-300" : ""
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-full">
                      <Pill className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{med.name}</h3>
                      <p className="text-sm text-gray-500">{med.activeIngredient}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Dosis:</span>
                    <span className="font-medium">
                      {med.dosage} {med.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tipo:</span>
                    <span className="font-medium capitalize">{med.type}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Stock:</span>
                    <span
                      className={`font-medium ${
                        isLowStock ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {med.stockQuantity} unidades
                    </span>
                  </div>
                </div>

                {isLowStock && (
                  <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg mb-4">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-600 font-medium">
                      Stock bajo
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleEdit(med)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-green-600 border border-green-600 rounded-lg hover:bg-green-50 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(med.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
