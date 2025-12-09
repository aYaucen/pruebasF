import axios from 'axios';
const API = 'http://localhost:3004/api/pedidos';
// PEDIDOS
export const listarPedidos = () => axios.get(API);
export const registrarPedido = (data) => axios.post(API, data);
export const editarPedido = (id, data) => axios.put(`${API}/${id}`, data);
export const eliminarPedido = (id) => axios.delete(`${API}/${id}`);
export const cambiarEstadoPedido = (id_pedido, nuevo_estado) =>
  axios.put(`${API}/${id_pedido}/estado`, { nuevo_estado });
// HISTORIAL
export const obtenerHistorial = (params) =>
  axios.get(`${API}/historial`, { params }).then(res => res.data);
// REPORTES
export const obtenerReporte = (params) =>
  axios.get(`${API}/reporte`, { params }).then(res => res.data);
export const descargarPDF = (params) =>
  axios.get(`${API}/reporte/pdf`, { params, responseType: 'blob' });
// FACTURA INDIVIDUAL
export const descargarFacturaPedido = (id_pedido) =>
  axios.get(`${API}/${id_pedido}/factura`, { responseType: 'blob' });






