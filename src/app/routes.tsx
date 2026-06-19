import { createBrowserRouter, Navigate } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Register from "./components/Register";
import CaregiverLayout from "./components/caregiver/CaregiverLayout";
import CaregiverHome from "./components/caregiver/CaregiverHome";
import Dispenser from "./components/caregiver/Dispenser";
import CaregiverMedications from "./components/caregiver/CaregiverMedications";
import CaregiverAlerts from "./components/caregiver/CaregiverAlerts";
import History from "./components/caregiver/History";
import DoctorLayout from "./components/doctor/DoctorLayout";
import DoctorHome from "./components/doctor/DoctorHome";
import DoctorPatients from "./components/doctor/DoctorPatients";
import DoctorReports from "./components/doctor/DoctorReports";
import DoctorAlerts from "./components/doctor/DoctorAlerts";
import Patients from "./components/Patients";
import Medications from "./components/Medications";
import Schedules from "./components/Schedules";
import NotFound from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/caregiver",
    element: (
      <ProtectedRoute requiredRole="caregiver">
        <CaregiverLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: CaregiverHome },
      { path: "dispenser", Component: Dispenser },
      { path: "medications", Component: CaregiverMedications },
      { path: "alerts", Component: CaregiverAlerts },
      { path: "history", Component: History },
    ],
  },
  {
    path: "/doctor",
    element: (
      <ProtectedRoute requiredRole="doctor">
        <DoctorLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: DoctorHome },
      { path: "patients", Component: DoctorPatients },
      { path: "patients/manage", Component: Patients },
      { path: "medications", Component: Medications },
      { path: "schedules", Component: Schedules },
      { path: "reports", Component: DoctorReports },
      { path: "alerts", Component: DoctorAlerts },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
