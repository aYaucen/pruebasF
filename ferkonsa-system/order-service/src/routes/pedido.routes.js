const express = require('express');
const router = express.Router();
const {
  registrarPedido,
  editarPedido,
  listarPedidos,
  obtenerHistorial,
  generarFacturaPDF,
  obtenerChoferesParaFiltro,
  obtenerVehiculosParaFiltro,
  actualizarEstadoPedido,
  obtenerNotificaciones
} = require('../controllers/pedido.controller');


router.post('/', registrarPedido);
router.put('/:id_pedido', editarPedido);
router.get('/', listarPedidos);
router.get('/historial', obtenerHistorial);
router.get('/:id/factura', generarFacturaPDF);
router.get('/choferes', obtenerChoferesParaFiltro);
router.get('/vehiculos', obtenerVehiculosParaFiltro);
router.put('/estado/:id_pedido', actualizarEstadoPedido);
router.get("/notificaciones/admin", obtenerNotificaciones);





module.exports = router;
