import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Package, Pill, Bell, Clock, LogOut } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import logo from "../../../imports/neurodispenser.png";

export default function CaregiverLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { path: "/caregiver", icon: Home, label: "Inicio" },
    { path: "/caregiver/dispenser", icon: Package, label: "Dispensador" },
    { path: "/caregiver/medications", icon: Pill, label: "Medicamentos" },
    { path: "/caregiver/alerts", icon: Bell, label: "Alertas" },
    { path: "/caregiver/history", icon: Clock, label: "Historial" },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-gradient-to-b from-blue-600 to-blue-700 text-white flex flex-col">
        <div className="p-6 border-b border-blue-500">
          <div className="bg-white rounded-lg p-3">
            <img src={logo} alt="NeuroDispenser" className="w-full" />
          </div>
          <p className="text-blue-100 text-sm text-center mt-3">Portal del Cuidador</p>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-white text-blue-600 font-medium shadow-lg"
                        : "text-blue-100 hover:bg-blue-500"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-blue-500">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white hover:bg-blue-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
