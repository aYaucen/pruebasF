const express = require("express");
const router = express.Router();
const {
  getEntregasAsignadas,
  getHistorialEntregas,
  actualizarEstadoPedido,
  getChoferes,
  actualizarChofer,
  buscarChoferes,
  obtenerChoferes,
  getChoferesDisponibles
} = require("../controllers/chofer.controller");

const verificarToken = require("../middleware/authMiddleware");

// Ruta para ver entregas asignadas (requiere token)
router.get("/entregas", verificarToken, getEntregasAsignadas);

// Ruta para historial de entregas (requiere token)
router.get("/historial", verificarToken, getHistorialEntregas);

// Ruta para actualizar estado del pedido (requiere token)
router.put("/estado/:id", verificarToken, actualizarEstadoPedido);

router.get("/filtrar", obtenerChoferes);
router.get("/disponibles", getChoferesDisponibles);

module.exports = router;
