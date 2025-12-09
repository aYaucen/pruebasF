const pool = require('../db/db');

// GET /api/reportes/dashboard
const obtenerDashboard = async (req, res) => {
  try {
    // 1. Cantidad de pedidos por estado
    const pedidosPorEstado = await pool.query(`
      SELECT estado, COUNT(*) AS cantidad
      FROM pedido
      GROUP BY estado
    `);

    // 2. Cantidad de pedidos por chofer
    const pedidosPorChofer = await pool.query(`
      SELECT CONCAT(u.nombre, ' ', u.apellido) AS chofer, COUNT(*) AS cantidad
      FROM asignacion a
      JOIN chofer c ON c.id_chofer = a.id_chofer
      JOIN usuario u ON u.id_usuario = c.id_usuario
      GROUP BY u.nombre, u.apellido
    `);

    // 3. Cantidad de pedidos por vehículo
    const pedidosPorVehiculo = await pool.query(`
      SELECT v.placa AS vehiculo, COUNT(*) AS cantidad
      FROM asignacion a
      JOIN vehiculo v ON v.id_vehiculo = a.id_vehiculo
      GROUP BY v.placa
    `);

    // 4. Ingresos por mes y año
    const ingresosMensuales = await pool.query(`
      SELECT 
        EXTRACT(YEAR FROM fecha_registro) AS anio,
        TO_CHAR(fecha_registro, 'Month') AS mes,
        EXTRACT(MONTH FROM fecha_registro) AS mes_numero,
        SUM(total) AS total
      FROM pedido
      WHERE estado IN ('asignado', 'en camino', 'entregado')
      GROUP BY anio, mes, mes_numero
      ORDER BY anio DESC, mes_numero ASC
    `);

    res.json({
      pedidosPorEstado: pedidosPorEstado.rows,
      pedidosPorChofer: pedidosPorChofer.rows,
      pedidosPorVehiculo: pedidosPorVehiculo.rows,
      ingresosMensuales: ingresosMensuales.rows
    });
  } catch (error) {
    console.error("Error en obtenerDashboard:", error);
    res.status(500).json({ error: 'Error al obtener datos del dashboard', detalle: error.message });
  }
};

module.exports = {
  obtenerDashboard
};

