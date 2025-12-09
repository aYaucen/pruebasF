import { useEffect, useState } from "react";
import {
  listarPedidos,
  editarPedido,
  descargarFacturaPedido
} from "../../services/apiPedido";
import { Download, Save } from "lucide-react";
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"


export default function PedidosAdmin() {
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => {
    const cargarPedidos = async () => {
      try {
        const res = await listarPedidos();
        setPedidos(res.data);
      } catch (error) {
        console.error("Error al cargar pedidos:", error);
      }
    };
    cargarPedidos();
  }, []);

  const handleGuardarPrecios = async (id, index) => {
    const pedido = pedidos[index];
    const { precio_pedido, precio_entrega } = pedido;

    if (!precio_pedido || !precio_entrega) return;

    try {
      await editarPedido(id, { precio_pedido, precio_entrega });
      const actualizado = { ...pedido, estado: "generado", total: Number(precio_pedido) + Number(precio_entrega) };
      const nuevosPedidos = [...pedidos];
      nuevosPedidos[index] = actualizado;
      setPedidos(nuevosPedidos);
    } catch (error) {
      console.error("Error al guardar precios:", error);
    }
  };

  const handleFactura = async (id) => {
    try {
      const res = await descargarFacturaPedido(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `factura_pedido_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error al generar factura:", error);
    }
  };

  const handleChange = (index, campo, valor) => {
    const nuevos = [...pedidos];
    nuevos[index][campo] = valor;
    setPedidos(nuevos);
  };

  return (
    <div className="min-h-screen px-8 py-10 font-roboto bg-[#f8f4f4]">
      <BotonRegresar />
      <h1 className="text-4xl font-bold text-[#ff0400] mb-8">Gestión de Pedidos</h1>

      {pedidos.length === 0 ? (
        <p className="text-[#b5b5b5]">No hay pedidos registrados.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {pedidos.map((pedido, index) => (
            <div
              key={pedido.id_pedido}
              className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-[#ff0400]"
            >
              <h2 className="text-xl font-semibold text-[#ff0400] mb-2">
                Pedido #{pedido.id_pedido}
              </h2>
              <p><strong>Cliente:</strong> {pedido.cliente}</p>
              <p><strong>Dirección:</strong> {pedido.direccion}</p>
              <p><strong>Fecha:</strong> {new Date(pedido.fecha_registro).toLocaleDateString()}</p>
              <p><strong>Estado:</strong> {pedido.estado}</p>

              <div className="mt-3">
                <p className="font-semibold">Productos:</p>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {pedido.detalles?.map((prod, i) => (
                    <li key={i}>{prod.cantidad} -- {prod.producto}</li>
                  ))}
                </ul>
              </div>

              {pedido.estado === "pendiente" ? (
                <>
                  <div className="mt-3">
                    <input
                      type="number"
                      placeholder="Precio del pedido"
                      value={pedido.precio_pedido || ""}
                      onChange={(e) => handleChange(index, "precio_pedido", e.target.value)}
                      className="w-full mt-2 p-2 rounded border border-gray-300"
                    />
                    <input
                      type="number"
                      placeholder="Precio de entrega"
                      value={pedido.precio_entrega || ""}
                      onChange={(e) => handleChange(index, "precio_entrega", e.target.value)}
                      className="w-full mt-2 p-2 rounded border border-gray-300"
                    />
                  </div>

                  <button
                    onClick={() => handleGuardarPrecios(pedido.id_pedido, index)}
                    className="mt-4 flex items-center gap-2 bg-[#ff0400] text-white px-4 py-2 rounded-xl hover:bg-red-600 transition"
                  >
                    <Save size={18} />
                    Guardar Precios
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-3"><strong>Total:</strong> ${pedido.total || "0.00"}</p>
                  <button
                    onClick={() => handleFactura(pedido.id_pedido)}
                    className="mt-4 flex items-center gap-2 bg-[#ff0400] text-white px-4 py-2 rounded-xl hover:bg-red-600 transition"
                  >
                    <Download size={18} />
                    Generar Factura
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
