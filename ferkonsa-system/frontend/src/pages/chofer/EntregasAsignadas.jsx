import { useEffect, useState } from "react";
import {
  getEntregasAsignadas,
  actualizarEstadoPedido,
} from "../../services/apiChofer";
import ModalConfirmar from "../../components/ui/ModalConfirmar";
import ModalExito from "../../components/ui/ModalExito";
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"


const EntregasAsignadas = () => {
  const [entregas, setEntregas] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [nuevoEstado, setNuevoEstado] = useState("");
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [mostrarExito, setMostrarExito] = useState(false);

  const cargarEntregas = async () => {
    const data = await getEntregasAsignadas();
    setEntregas(data);
  };

  useEffect(() => {
    cargarEntregas();
  }, []);

  const manejarCambioEstado = (entrega, estado) => {
    if (!estado || !entrega) return;
    setSeleccionada(entrega);
    setNuevoEstado(estado);
    setMostrarConfirmar(true);
  };

  const confirmarCambio = async () => {
    try {
      await actualizarEstadoPedido(seleccionada.id_pedido, nuevoEstado);
      setMostrarConfirmar(false);
      setMostrarExito(true);     // Mostrar mensaje visual de éxito
      cargarEntregas();          // Refrescar la lista
    } catch (error) {
      console.error("No se pudo actualizar el estado del pedido.");
    }
  };


  return (
    <div className="ml-64 p-8 font-['Roboto'] min-h-screen bg-[#f4f4f4]">
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <BotonRegresar />
        <h1 className="text-3xl font-bold text-[#ff0400] mb-6 text-center">
          Entregas Asignadas
        </h1>

        {entregas.length === 0 ? (
          <p className="text-gray-500 text-center">
            No hay entregas asignadas por el momento.
          </p>
        ) : (
          <div className="grid gap-6 max-w-4xl mx-auto">
            {entregas.map((item) => (
              <div
                key={item.id_pedido}
                className="bg-white border border-gray-200 rounded-xl shadow p-6"
              >
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Pedido #{item.id_pedido}
                  </h2>
                  <span
                    className={`text-sm px-3 py-1 rounded-full uppercase font-medium tracking-wide ${
                      item.estado === "asignado"
                        ? "bg-yellow-100 text-yellow-700"
                        : item.estado === "en camino"
                        ? "bg-blue-100 text-blue-700"
                        : item.estado === "entregado"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {item.estado}
                  </span>
                </div>

                <p className="text-gray-700 mb-1">
                  <strong>Cliente:</strong> {item.cliente}
                </p>
                <p className="text-gray-700 mb-4">
                  <strong>Dirección:</strong> {item.direccion}
                </p>

                <div className="flex flex-wrap gap-3">
                  {item.estado === "asignado" && (
                    <button
                      onClick={() => manejarCambioEstado(item, "en camino")}
                      className="bg-[#ff0400] hover:bg-red-600 text-white px-4 py-2 rounded-md font-semibold transition"
                    >
                      Marcar En Camino
                    </button>
                  )}
                  {item.estado === "en camino" && (
                    <>
                      <button
                        onClick={() => manejarCambioEstado(item, "entregado")}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-semibold transition"
                      >
                        Entregado
                      </button>
                      <button
                        onClick={() =>
                          manejarCambioEstado(item, "no entregado")
                        }
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md font-semibold transition"
                      >
                        No Entregado
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {mostrarConfirmar && (
        <ModalConfirmar
          mensaje={
            nuevoEstado
              ? `¿Confirmar cambio a "${nuevoEstado}"?`
              : "¿Deseas confirmar esta acción?"
          }
          onConfirmar={confirmarCambio}
          onCancelar={() => setMostrarConfirmar(false)}
        />
      )}

      <ModalExito
        visible={mostrarExito}
        mensaje="Estado actualizado con éxito."
        onCerrar={() => setMostrarExito(false)}
      />
    </div>
  );
};

export default EntregasAsignadas;
