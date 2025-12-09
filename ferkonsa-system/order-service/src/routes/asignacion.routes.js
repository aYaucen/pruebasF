const pool = require('../db/db');
const express = require('express');
const router = express.Router();

const {
  asignarPedido,
  editarAsignacion,
  eliminarAsignacion,
  cambiarEstadoPedido,
  listarAsignaciones,
  obtenerChoferesDisponibles,
  obtenerVehiculosDisponibles
} = require('../controllers/asignacion.controller');

// Asignaciones CRUD + flujo
router.post('/asignar', asignarPedido);
router.put('/asignacion/:id_asignacion', editarAsignacion);
router.delete('/asignacion/:id_asignacion', eliminarAsignacion);
router.put('/:id_pedido/estado', cambiarEstadoPedido);
router.get('/asignaciones', listarAsignaciones);

// Choferes y Vehículos disponibles (solo para asignar)
router.get('/choferes', obtenerChoferesDisponibles);
router.get('/vehiculos', obtenerVehiculosDisponibles);

// Obtener entregas asignadas a un chofer
router.get('/chofer/:id_chofer', async (req, res) => {
  try {
    const { id_chofer } = req.params;
    const result = await pool.query(`
      SELECT 
        p.id_pedido, 
        p.direccion, 
        p.estado, 
        TO_CHAR(p.fecha_registro, 'YYYY-MM-DD') AS fecha,
        p.cliente AS cliente
      FROM pedido p
      JOIN asignacion a ON a.id_pedido = p.id_pedido
      WHERE a.id_chofer = $1
      ORDER BY p.fecha_registro DESC

    `, [id_chofer]);

    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener entregas del chofer:", error);
    res.status(500).json({ error: "Error al obtener entregas del chofer" });
  }
});


module.exports = router;