import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Rutas de páginas principales
import DashboardAdmin from "../pages/DashboardAdmin";
import InicioAdmin from "../pages/InicioAdmin";
import DashboardChofer from "../pages/DashboardChofer";

// Login y autenticación
import Login from "../pages/Login";
import Registro from "../pages/Registro";
import Recuperar from "../pages/Recuperar";
import Restablecer from "../pages/Restablecer";

// Rutas de administración
import UsuariosListar from "../components/admin/UsuariosListar";
import UsuariosAgregar from "../components/admin/UsuariosAgregar";
import VehiculosAdmin from "../components/admin/VehiculosAdmin";
import ChoferesAdmin from "../components/admin/ChoferesAdmin";
import PedidosAdmin from "../components/admin/PedidosAdmin";
import AsignacionesAdmin from "../components/admin/AsignacionesAdmin";
import ReportePedidos from "../components/admin/ReportePedidos";
import HistorialEntregasAdmin from "../components/admin/HistorialEntregas";
import DashboardReportes from "../components/admin/ReportePedidos";

// Rutas del chofer
import EntregasAsignadas from "../pages/chofer/EntregasAsignadas";
import HistorialEntregasChofer from "../pages/chofer/HistorialEntregas";

// Protección de rutas privadas por token y rol
function RutaPrivada({ children, rolPermitido }) {
  const token = localStorage.getItem("token");
  const rol = parseInt(localStorage.getItem("rol"));
  if (!token) return <Navigate to="/login" />;
  if (rolPermitido && rol !== rolPermitido) return <Navigate to="/login" />;
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/restablecer/:token" element={<Restablecer />} />
        
         {/* Admin */}
        <Route
          path="/admin"
          element={
            <RutaPrivada rolPermitido={1}>
              <DashboardAdmin />
            </RutaPrivada>
          }
        >
          <Route index element={<InicioAdmin />} />
          <Route path="usuarios/listar" element={<UsuariosListar />} />
          <Route path="usuarios/agregar" element={<UsuariosAgregar />} />
          <Route path="vehiculos/listar" element={<VehiculosAdmin />} />
          <Route path="choferes/listar" element={<ChoferesAdmin />} />
          <Route path="asignaciones" element={<AsignacionesAdmin />} />
          <Route path="historial" element={<HistorialEntregasAdmin />} />
          <Route path="reportes" element={<ReportePedidos />} />
          <Route path="pedidos" element={<PedidosAdmin />} />
          <Route path="/admin/reportes/dashboard" element={<DashboardReportes/>} />

        </Route>

        {/* Chofer */}
        <Route
          path="/chofer"
          element={
            <RutaPrivada rolPermitido={2}>
              <DashboardChofer />
            </RutaPrivada>
          }
        >
          <Route index element={<EntregasAsignadas />} />
          <Route path="historial" element={<HistorialEntregasChofer />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}
