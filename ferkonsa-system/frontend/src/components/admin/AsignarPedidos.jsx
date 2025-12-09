import React, { useEffect, useState } from "react";
import {
  obtenerPedidosPendientes,
} from "../../services/apiPedido";
import {  asignarPedido,
  obtenerChoferes,
  obtenerVehiculos
} from "../../services/apiAsignacion";

const AsignarPedidos = () => {
  const [pedidos, setPedidos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [choferes, setChoferes] = useState([]);
  const [asignaciones, setAsignaciones] = useState({});

  const cargarDatos = async () => {
    const pedidosRes = await obtenerPedidosPendientes();
    const vehiculosRes = await obtenerVehiculos();
    const choferesRes = await obtenerChoferes();
    setPedidos(pedidosRes);
    setVehiculos(vehiculosRes);
    setChoferes(choferesRes);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleInputChange = (id_pedido, campo, valor) => {
    setAsignaciones((prev) => ({
      ...prev,
      [id_pedido]: {
        ...prev[id_pedido],
        [campo]: valor
      }
    }));
  };

  const handleAsignar = async (id_pedido) => {
    const asignacion = asignaciones[id_pedido];
    if (!asignacion?.precio_pedido || !asignacion?.precio_entrega || !asignacion?.id_vehiculo || !asignacion?.id_chofer) {
      alert("Completa todos los campos antes de asignar.");
      return;
    }
    try {
      await asignarPedido({ id_pedido, ...asignacion });
      alert("Pedido asignado correctamente");
      cargarDatos();
    } catch (error) {
      console.error(error);
      alert("Error al asignar pedido");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-[#ff0400] mb-4">Asignar Pedidos Pendientes</h2>
      {pedidos.length === 0 ? (
        <p>No hay pedidos pendientes por asignar.</p>
      ) : (
        pedidos.map((p) => (
          <div key={p.id_pedido} className="border p-4 rounded mb-4 shadow-md">
            <p><strong>Cliente:</strong> {p.cliente}</p>
            <p><strong>Dirección:</strong> {p.direccion}</p>
            <p><strong>Productos:</strong></p>
            <ul className="list-disc pl-5">
              {p.detalles.map((d, i) => (
                <li key={i}>{d.producto} - Cant: {d.cantidad}</li>
              ))}
            </ul>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-4">
              <input
                type="number"
                placeholder="Precio del pedido"
                className="p-2 rounded border"
                value={asignaciones[p.id_pedido]?.precio_pedido || ""}
                onChange={(e) => handleInputChange(p.id_pedido, "precio_pedido", e.target.value)}
              />
              <input
                type="number"
                placeholder="Precio de entrega"
                className="p-2 rounded border"
                value={asignaciones[p.id_pedido]?.precio_entrega || ""}
                onChange={(e) => handleInputChange(p.id_pedido, "precio_entrega", e.target.value)}
              />
              <select
                className="p-2 rounded border"
                value={asignaciones[p.id_pedido]?.id_vehiculo || ""}
                onChange={(e) => handleInputChange(p.id_pedido, "id_vehiculo", e.target.value)}
              >
                <option value="">Seleccione vehículo</option>
                {vehiculos.map((v) => (
                  <option key={v.id_vehiculo} value={v.id_vehiculo}>{v.placa}</option>
                ))}
              </select>
              <select
                className="p-2 rounded border"
                value={asignaciones[p.id_pedido]?.id_chofer || ""}
                onChange={(e) => handleInputChange(p.id_pedido, "id_chofer", e.target.value)}
              >
                <option value="">Seleccione chofer</option>
                {choferes.map((c) => (
                  <option key={c.id_chofer} value={c.id_chofer}>{c.nombre_completo}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => handleAsignar(p.id_pedido)}
              className="mt-4 bg-[#ff0400] text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Asignar Pedido
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default AsignarPedidos;
