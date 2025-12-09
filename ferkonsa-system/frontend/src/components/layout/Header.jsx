import { Bell, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Header() {
  const [notificaciones, setNotificaciones] = useState({ nuevos: [], noEntregados: [] });

  useEffect(() => {
    const fetchNotificaciones = async () => {
      try {
        const res = await axios.get("http://localhost:3004/api/pedidos/notificaciones/admin");
        setNotificaciones(res.data);
      } catch (err) {
        console.error("Error al obtener notificaciones:", err);
      }
    };

    fetchNotificaciones();
    const intervalo = setInterval(fetchNotificaciones, 30000); // cada 30s

    return () => clearInterval(intervalo);
  }, []);

  const total = notificaciones.nuevos.length + notificaciones.noEntregados.length;

  return (
    <header className="h-16 bg-white border-b border-gray-200 fixed top-0 left-60 right-0 flex items-center justify-between px-6 z-50 font-roboto shadow-sm">
      <div className="flex items-center gap-6">
        <div className="relative cursor-pointer group">
          <Bell className="text-[#ff0400]" size={22} />
          {total > 0 && (
            <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full px-1.5">
              {total}
            </span>
          )}
          <div className="absolute hidden group-hover:block top-8 right-0 bg-white border shadow-md text-sm rounded-lg p-3 w-72 z-10">
            <p className="font-semibold mb-2">Notificaciones</p>
            <ul className="space-y-1">
              {notificaciones.nuevos.map((n) => (
                <li key={`nuevo-${n.id_pedido}`} className="text-gray-700">
                  🆕 Pedido #{n.id_pedido} – {n.cliente}
                </li>
              ))}
              {notificaciones.noEntregados.map((n) => (
                <li key={`no-${n.id_pedido}`} className="text-gray-700">
                  ⚠️ No entregado #{n.id_pedido} – {n.cliente}
                </li>
              ))}
              {total === 0 && <li className="text-gray-500">Sin notificaciones</li>}
            </ul>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <UserCircle size={26} className="text-[#ff0400]" />
          <span className="text-sm text-gray-800 font-medium">Administrador</span>
        </div>
      </div>
    </header>
  );
}
