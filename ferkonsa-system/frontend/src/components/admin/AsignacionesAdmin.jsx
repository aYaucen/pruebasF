import { useEffect, useState } from "react";
import { listarPedidos } from "../../services/apiPedido";
import ModalAsignar from "../admin/ModalAsignar";
import { toast } from "react-toastify";
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"


export default function AsignacionesAdmin() {
  const [pedidosGenerados, setPedidosGenerados] = useState([]);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);

  const obtenerDatos = async () => {
    try {
      const { data } = await listarPedidos();
      const generados = data.filter(p => p.estado === "generado");
      setPedidosGenerados(generados);
    } catch (error) {
      toast.error("Error al cargar pedidos generados.");
    }
  };

  const abrirModal = (pedido) => {
    setPedidoSeleccionado(pedido);
    setMostrarModal(true);
  };

  useEffect(() => {
    obtenerDatos();
  }, []);

  return (
    <div className="min-h-screen bg-[#f3eaea] p-6 font-roboto">
      <BotonRegresar />
      <h1 className="text-3xl font-bold text-[#ff0400] mb-4">Asignar Pedidos Generados</h1>

      {pedidosGenerados.length === 0 ? (
        <p className="text-[#b5b5b5]">No hay pedidos generados disponibles para asignar.</p>
      ) : (
        <div className="space-y-4">
          {pedidosGenerados.map(pedido => (
            <div key={pedido.id_pedido} className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-[#ff0400]">
              <h2 className="text-xl font-semibold text-[#ff0400] mb-2">Pedido #{pedido.id_pedido}</h2>
              <p><strong>Cliente:</strong> {pedido.cliente}</p>
              <p><strong>Dirección:</strong> {pedido.direccion}</p>
              <p><strong>Fecha:</strong> {new Date(pedido.fecha_registro).toLocaleDateString()}</p>
              <p><strong>Estado:</strong> {pedido.estado}</p>
              <p><strong>Total:</strong> ${pedido.total}</p>
              <p className="mt-2 font-bold">Productos:</p>
              <ul className="list-disc list-inside text-sm">
                {pedido.detalles?.map((d, idx) => (
                  <li key={idx}>{d.cantidad} -- {d.producto}</li>
                ))}
              </ul>
              <button
                onClick={() => abrirModal(pedido)}
                className="mt-4 bg-[#ff0400] text-white px-4 py-2 rounded-xl hover:bg-red-600 transition"
              >
                Asignar Vehículo y Chofer
              </button>
            </div>
          ))}
        </div>
      )}

      {mostrarModal && pedidoSeleccionado && (
        <ModalAsignar
          pedido={pedidoSeleccionado}
          onClose={() => setMostrarModal(false)}
          onAsignar={obtenerDatos} // recarga después de asignar
        />
      )}
    </div>
  );
}
