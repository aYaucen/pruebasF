const express = require('express');
const router = express.Router();
const { obtenerDashboard } = require('../controllers/reporte.controller');

// Ruta principal del dashboard
router.get('/dashboard', obtenerDashboard);

module.exports = router;
