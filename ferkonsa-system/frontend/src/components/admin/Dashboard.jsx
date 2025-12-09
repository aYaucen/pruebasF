import { useEffect, useState } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer
} from "recharts";
import axios from "axios";

const colores = ["#ff0400", "#ff7300", "#ffbf00", "#a0e426", "#00c2f2", "#d72638"];

export default function DashboardReportes() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:3005/api/reportes/dashboard");
        setData(res.data);
      } catch (error) {
        console.error("Error al obtener los datos del dashboard:", error);
      }
    };
    fetchData();
  }, []);

  if (!data) return <p className="p-6">Cargando datos...</p>;

  return (
    <div className="p-6 font-roboto bg-[#f7f7f7] min-h-screen">
      <h1 className="text-3xl font-bold text-[#ff0400] mb-6">Estadísticas del Sistema</h1>

      {/* Gráfico de pedidos por estado */}
      <div className="bg-white p-4 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-2">Cantidad de Pedidos por Estado</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.pedidos_por_estado}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="estado" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="cantidad" fill="#ff0400" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de pedidos por chofer */}
      <div className="bg-white p-4 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-2">Cantidad de Pedidos por Chofer</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              dataKey="cantidad"
              data={data.pedidos_por_chofer}
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.pedidos_por_chofer.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colores[index % colores.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de pedidos por vehículo */}
      <div className="bg-white p-4 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-2">Cantidad de Pedidos por Vehículo</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              dataKey="cantidad"
              data={data.pedidos_por_vehiculo}
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.pedidos_por_vehiculo.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colores[index % colores.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de ingresos por mes */}
      <div className="bg-white p-4 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-2">Ingresos por Mes</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.ingresos_por_mes}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#00c2f2" name="Ingresos ($)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
