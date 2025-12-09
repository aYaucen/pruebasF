import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { FaSearch } from "react-icons/fa";
import { obtenerHistorial } from "../../services/apiPedido"; // Asegúrate que esta función apunte al backend correcto
import { obtenerChoferes,  } from "../../services/apiChoferes";
import {obtenerVehiculos} from "../../services/apiVehiculos"; 
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"



const HistorialAsignaciones = () => {
  const [estado, setEstado] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [idChofer, setIdChofer] = useState("");
  const [idVehiculo, setIdVehiculo] = useState("");
  const [historial, setHistorial] = useState([]);
  const [choferes, setChoferes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);

  const hoy = dayjs().format("YYYY-MM-DD");
  const minFecha = "1990-01-01";

  const cargarHistorial = async () => {
    try {
      const filtros = {};
      if (estado) filtros.estado = estado;
      if (desde) filtros.desde = desde;
      if (hasta) filtros.hasta = hasta;
      if (idChofer) filtros.id_chofer = idChofer;
      if (idVehiculo) filtros.id_vehiculo = idVehiculo;

      const data = await obtenerHistorial(filtros);
      setHistorial(data || []);
    } catch (error) {
      console.error("Error al cargar historial:", error);
    }
  };

  useEffect(() => {
    const cargarFiltros = async () => {
      try {
        const ch = await obtenerChoferes();
        setChoferes(ch || []);
        const ve = await obtenerVehiculos();
        setVehiculos(ve || []);
      } catch (error) {
        console.error("Error cargando filtros:", error);
      }
    };

    cargarFiltros();
    cargarHistorial();
  }, []);

  return (
    <div className="p-8">
      <BotonRegresar />
      <h2 className="text-2xl font-bold mb-4 text-[#ff0400]">Historial de Asignaciones</h2>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-4">
        <select className="rounded p-2" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Estados</option>
          <option value="asignado">Asignado</option>
          <option value="en camino">En camino</option>
          <option value="entregado">Entregado</option>
          <option value="pendiente">Pendiente</option>
        </select>

        <input type="date" className="rounded p-2" value={desde} min={minFecha} max={hoy} onChange={(e) => setDesde(e.target.value)} />
        <input type="date" className="rounded p-2" value={hasta} min={minFecha} max={hoy} onChange={(e) => setHasta(e.target.value)} />

        <select className="rounded p-2" value={idChofer} onChange={(e) => setIdChofer(e.target.value)}>
          <option value="">Choferes</option>
          {choferes.map((c) => (
            <option key={c.id_chofer} value={c.id_chofer}>
              {c.nombre_completo}
            </option>
          ))}
        </select>

        <select className="rounded p-2" value={idVehiculo} onChange={(e) => setIdVehiculo(e.target.value)}>
          <option value="">Vehículos</option>
          {vehiculos.map((v) => (
            <option key={v.id_vehiculo} value={v.id_vehiculo}>
              {v.placa}
            </option>
          ))}
        </select>
      </div>

      <button onClick={cargarHistorial} className="flex items-center gap-2 bg-[#ff0400] text-white px-4 py-2 rounded mb-6 hover:bg-red-700 transition">
        <FaSearch /> Buscar
      </button>

      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-[#ff0400] text-white">
          <tr>
            <th className="p-2">ID Asignación</th>
            <th className="p-2">ID Pedido</th>
            <th className="p-2">Fecha</th>
            <th className="p-2">Cliente</th>
            <th className="p-2">Dirección</th>
            <th className="p-2">Estado</th>
            <th className="p-2">Chofer</th>
            <th className="p-2">Vehículo</th>
            <th className="p-2">Total</th>
          </tr>
        </thead>
        <tbody>
          {historial.length > 0 ? (
            historial.map((h) => (
              <tr key={h.id_asignacion} className="text-center bg-white border-t">
                <td className="p-2">{h.id_asignacion}</td>
                <td className="p-2">{h.id_pedido}</td>
                <td className="p-2">{h.fecha ? dayjs(h.fecha).format("DD/MM/YYYY") : ""}</td>
                <td className="p-2">{h.cliente}</td>
                <td className="p-2">{h.direccion}</td>
                <td className="p-2 capitalize">{h.estado}</td>
                <td className="p-2">{h.chofer || "Sin asignar"}</td>
                <td className="p-2">{h.vehiculo || "Sin vehículo"}</td>
                <td className="p-2">${parseFloat(h.total || 0).toFixed(2)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="text-center p-4 text-gray-600">
                No se encontraron resultados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default HistorialAsignaciones; 