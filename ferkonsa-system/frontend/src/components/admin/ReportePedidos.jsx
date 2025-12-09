import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, PieChart, Pie, Cell,
  RadialBarChart, RadialBar
} from "recharts";
import axios from "axios";
import BotonRegresar from "../../components/ui/BotonRegresar"; // o "../ui/BotonRegresar"


// Colores corporativos definidos en documento de requisitos V3
const colores = ["#ff0400", "#1976d2", "#00bfa5", "#f9a825", "#ab47bc", "#26c6da", "#ec407a", "#7e57c2"];

const ReportePedidos = () => {
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      const res = await axios.get("http://localhost:3005/api/reportes/dashboard");
      const formatted = {
        pedidosPorEstado: res.data.pedidosPorEstado.map((e, i) => ({
          ...e,
          cantidad: Number(e.cantidad),
          fill: colores[i % colores.length],
          name: e.estado
        })),
        pedidosPorChofer: res.data.pedidosPorChofer.map((e, i) => ({
          ...e,
          cantidad: Number(e.cantidad),
          fill: colores[i % colores.length],
          name: e.chofer
        })),
        pedidosPorVehiculo: res.data.pedidosPorVehiculo.map((e, i) => ({
          ...e,
          cantidad: Number(e.cantidad),
          fill: colores[i % colores.length],
          name: e.vehiculo
        })),
        ingresosMensuales: res.data.ingresosMensuales.map(e => ({
          ...e,
          total: Number(e.total)
        }))
      };
      setData(formatted);
    } catch (err) {
      console.error("Error al cargar los reportes:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) return <div className="p-4 text-gray-700">Cargando datos...</div>;

  return (
    <div className="p-6 md:p-10 bg-white text-gray-900 space-y-10 min-h-screen">
      <BotonRegresar />
      <h1 className="text-3xl font-bold mb-4">Dashboard de Reportes</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Pedidos por Estado - RadialBarChart */}
        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Pedidos por Estado</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadialBarChart
              innerRadius="10%"
              outerRadius="80%"
              data={data.pedidosPorEstado}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                minAngle={15}
                background
                clockWise
                dataKey="cantidad"
              >
                {data.pedidosPorEstado.map((entry, index) => (
                  <Cell key={`estado-${index}`} fill={entry.fill} />
                ))}
              </RadialBar>
              <Legend iconSize={10} layout="horizontal" verticalAlign="bottom" align="center" />
              <Tooltip />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>

        {/* Pedidos por Chofer - PieChart */}
        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Pedidos por Chofer</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.pedidosPorChofer}
                dataKey="cantidad"
                nameKey="chofer"
                outerRadius={100}
                label
              >
                {data.pedidosPorChofer.map((entry, index) => (
                  <Cell key={`chofer-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Pedidos por Vehículo - PieChart */}
        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Pedidos por Vehículo</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.pedidosPorVehiculo}
                dataKey="cantidad"
                nameKey="vehiculo"
                outerRadius={100}
                label
              >
                {data.pedidosPorVehiculo.map((entry, index) => (
                  <Cell key={`vehiculo-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Ingresos por Mes - BarChart */}
        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Ingresos por Mes</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.ingresosMensuales}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#ff0400" name="Total" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ReportePedidos;