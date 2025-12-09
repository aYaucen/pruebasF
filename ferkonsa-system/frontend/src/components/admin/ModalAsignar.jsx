import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { obtenerChoferes, obtenerVehiculos, asignarPedido  } from "../../services/apiAsignacion";

const ModalAsignar = ({ pedido, onClose, onAsignar }) => {
  const [vehiculo, setVehiculo] = useState("");
  const [chofer, setChofer] = useState("");
  const [vehiculos, setVehiculos] = useState([]);
  const [choferes, setChoferes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const ch = await obtenerChoferes();
        const vh = await obtenerVehiculos();
        setChoferes(ch);
        setVehiculos(vh);
      } catch (error) {
        console.error("Error al cargar choferes o vehículos:", error);
        toast.error("Error al obtener choferes o vehículos.");
      }
    };
    cargarDatos();
  }, []);

  const handleAsignar = async () => {
    if (!vehiculo || !chofer) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      const payload = {
        id_pedido: pedido.id_pedido,
        id_vehiculo: vehiculo,
        id_chofer: chofer
      };
      await asignarPedido(payload);
      toast.success("Pedido asignado correctamente");
      onAsignar(); // función pasada por el padre
      onClose();
    } catch (err) {
      console.error("Error detallado:", err.response?.data || err.message || err);
      setError("Error al asignar el pedido.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded shadow-lg w-[95%] md:w-[500px]">
        <h3 className="text-xl font-semibold mb-4 text-[#ff0400]">
          Asignar Pedido #{pedido.id_pedido}
        </h3>

        <div className="mb-2"><strong>Cliente:</strong> {pedido.cliente}</div>
        <div className="mb-2"><strong>Dirección:</strong> {pedido.direccion}</div>
        <div className="mb-4">
          <strong>Productos:</strong>
          <ul className="list-disc ml-6">
            {pedido.detalles?.map((d, i) => (
              <li key={i}>{d.cantidad} -- {d.producto}</li>
            ))}
          </ul>
        </div>

        <select value={vehiculo} onChange={(e) => setVehiculo(e.target.value)} className="w-full p-2 border rounded mb-2">
          <option value="">Seleccione un vehículo</option>
          {vehiculos.map((v) => (
            <option key={v.id_vehiculo} value={v.id_vehiculo}>{v.placa}</option>
          ))}
        </select>

        <select value={chofer} onChange={(e) => setChofer(e.target.value)} className="w-full p-2 border rounded mb-2">
          <option value="">Seleccione un chofer</option>
          {choferes.map((c) => (
            <option key={c.id_chofer} value={c.id_chofer}>{c.nombre_completo}</option>
          ))}
        </select>

        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-400 text-white hover:bg-gray-600">
            Cancelar
          </button>
          <button onClick={handleAsignar} className="px-4 py-2 rounded bg-[#ff0400] text-white hover:bg-red-700">
            Asignar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalAsignar;