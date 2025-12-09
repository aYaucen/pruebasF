import axios from 'axios'

// Rutas para chofer autenticado (módulo chofer)
const API_CHOFER = 'http://localhost:3003/api/chofer'

const getAuthHeader = () => {
  const token = localStorage.getItem('token')
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
}

// Obtener entregas asignadas al chofer logueado
export const getEntregasAsignadas = async () => {
  const id_chofer = localStorage.getItem("id_chofer");
  try {
    const res = await axios.get(`http://localhost:3004/api/asignaciones/chofer/${id_chofer}`);
    return res.data;
  } catch (error) {
    console.error("Error al obtener entregas:", error);
    return [];
  }
};

// Actualizar estado de una entrega
export const actualizarEstadoEntrega = async (idPedido, nuevo_estado) => {
  try {
    await axios.put(
      `http://localhost:3004/api/asignaciones/${idPedido}/estado`,
      { nuevo_estado }
    );
  } catch (error) {
    console.error("❌ Error al actualizar estado:", error);
    throw error;
  }
};

// 📄 Consultar historial filtrado
export const getHistorialEntregas = async (estado = '') => {
  const res = await axios.get(
    `${API_CHOFER}/historial${estado ? `?estado=${estado}` : ''}`,
    getAuthHeader()
  )
  return res.data
}

//actualizarEntrega desde el módulo del chofer
export const actualizarEstadoPedido = async (id_pedido, estado) => {
  try {
    const res = await axios.put(
      `http://localhost:3004/api/pedidos/estado/${id_pedido}`,
      { estado }
    );
    return res.data;
  } catch (error) {
    console.error("Error al actualizar estado:", error);
    throw error;
  }
};
