import { useNavigate, NavLink } from "react-router-dom";
import {
  Home,
  Users,
  Truck,
  UserCog,
  Boxes,
  ClipboardCheck,
  Clock,
  BarChart,
  ClipboardList,
  LogOut
} from "lucide-react";

export default function Sidebar() {
  const rol = parseInt(localStorage.getItem("rol"));
  const navigate = useNavigate();

  const menuAdmin = [
    { nombre: "Inicio", icono: <Home size={20} />, ruta: "/admin" },
    { nombre: "Usuarios", icono: <Users size={20} />, ruta: "/admin/usuarios/listar" },
    { nombre: "Vehículos", icono: <Truck size={20} />, ruta: "/admin/vehiculos/listar" },
    { nombre: "Choferes", icono: <UserCog size={20} />, ruta: "/admin/choferes/listar" },
    { nombre: "Pedidos", icono: <Boxes size={20} />, ruta: "/admin/pedidos" },
    { nombre: "Asignaciones", icono: <ClipboardCheck size={20} />, ruta: "/admin/asignaciones" },
    { nombre: "Historial", icono: <Clock size={20} />, ruta: "/admin/historial" },
    { nombre: "Reportes", icono: <BarChart size={20} />, ruta: "/admin/reportes/dashboard" },
  ];

  const menuChofer = [
    { nombre: "Entregas", icono: <Truck size={20} />, ruta: "/chofer" },
    { nombre: "Historial", icono: <ClipboardList size={20} />, ruta: "/chofer/historial" },
  ];

  const menu = rol === 1 ? menuAdmin : menuChofer;

  const cerrarSesion = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <aside className="w-60 min-h-screen bg-[#ff0400] text-white fixed top-0 left-0 font-roboto flex flex-col">
      <div className="text-center text-2xl font-bold py-6 border-b border-white">FERKONSA</div>

      <nav className="flex flex-col p-4 gap-3">
        {menu.map((item, idx) => (
          <NavLink
            key={idx}
            to={item.ruta}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-md transition ${
                isActive ? 'bg-white text-[#ff0400] font-semibold' : 'hover:bg-white/20'
              }`
            }
          >
            {item.icono}
            <span className="text-sm">{item.nombre}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-4 pb-4">
        <button
          onClick={cerrarSesion}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-md hover:bg-white/20 transition text-white"
        >
          <LogOut size={20} />
          <span className="text-sm">Cerrar sesión</span>
        </button>
        <div className="text-center text-xs text-white mt-3">
          © 2025 FERKONSA S.A.
        </div>
      </div>
    </aside>
  );
}
