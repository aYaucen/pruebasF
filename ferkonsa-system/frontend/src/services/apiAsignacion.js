/* import axios from 'axios';

const API = 'http://localhost:3004/api/pedidos/asignaciones';

// Asignación de pedido
export const asignarPedido = (data) => axios.post(`${API}/asignar`, data);
export const editarAsignacion = (id, data) => axios.put(`${API}/asignacion/${id}`, data);
export const eliminarAsignacion = (id) => axios.delete(`${API}/asignacion/${id}`);
export const listarAsignaciones = () => axios.get(`${API}/asignaciones`);

// Filtros
export const obtenerChoferes = async () => {
  const res = await axios.get(`${API}/choferes`);
  return res.data;
};
export const obtenerVehiculos = async () => {
  const res = await axios.get(`${API}/vehiculos`);
  return res.data;
};
 */
// src/services/apiAsignacion.js
import axios from 'axios';

const API = 'http://localhost:3004/api/asignaciones';
const PEDIDOS_API = 'http://localhost:3004/api/pedidos';

// Asignación de pedido
export const asignarPedido = (data) => axios.post(`${API}/asignar`, data);
export const editarAsignacion = (id, data) => axios.put(`${API}/${id}`, data);
export const eliminarAsignacion = (id) => axios.delete(`${API}/${id}`);
export const listarAsignaciones = () => axios.get(`${API}`);

// Filtros para historial
export const obtenerChoferes = async () => {
  const res = await axios.get(`${PEDIDOS_API}/choferes`);
  return res.data;
};

export const obtenerVehiculos = async () => {
  const res = await axios.get(`${PEDIDOS_API}/vehiculos`);
  return res.data;
};
