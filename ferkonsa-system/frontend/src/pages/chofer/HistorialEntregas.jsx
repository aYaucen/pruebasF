import { useEffect, useState } from "react"
import { getHistorialEntregas } from "../../services/apiChofer"
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"

const HistorialEntregas = () => {
  const [historial, setHistorial] = useState([])
  const [filtro, setFiltro] = useState("")

  useEffect(() => {
    const cargar = async () => {
      const data = await getHistorialEntregas(filtro)
      setHistorial(data)
    }
    cargar()
  }, [filtro])

  return (
    <div className="ml-64 p-8 font-['Roboto'] min-h-screen bg-[#f4f4f4]">
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <BotonRegresar />
        <h1 className="text-3xl font-bold text-[#ff0400] mb-6 text-center">
          Historial de Entregas
        </h1>

        <div className="mb-6 text-center">
          <label className="mr-2 text-gray-700 font-medium">Filtrar por estado:</label>
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="border px-3 py-1 rounded-md"
          >
            <option value="">Todos</option>
            <option value="entregado">Entregado</option>
            <option value="no entregado">No Entregado</option>
          </select>
        </div>

        <div className="grid gap-6 max-w-4xl mx-auto">
          {historial.map((item) => (
            <div
              key={item.id_pedido}
              className="bg-white border border-gray-200 rounded-xl shadow p-6 space-y-2"
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold text-gray-800">
                  Pedido #{item.id_pedido}
                </h2>
                <span
                  className={`text-sm font-medium px-3 py-1 rounded-full ${
                    item.estado === "entregado"
                      ? "bg-green-100 text-green-700"
                      : item.estado === "no entregado"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.estado}
                </span>
              </div>
              <p className="text-gray-700">
                <strong>Cliente:</strong> {item.cliente ? item.cliente : "No disponible"}
              </p>
              <p className="text-gray-700">
                <strong>Dirección:</strong> {item.direccion}
              </p>
              <p className="text-gray-700">
                <strong>Fecha:</strong>{" "}
                {item.fecha || new Date(item.fecha_registro).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HistorialEntregas
