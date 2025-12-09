const express = require("express");
const router = express.Router();
const {
  getChoferes,
  actualizarChofer,
  buscarChoferes,
} = require("../controllers/chofer.controller");

// Ruta para listar todos los choferes (admin)
router.get("/", getChoferes);

// Ruta para buscar choferes por nombre o apellido (admin)
router.get("/buscar", buscarChoferes);

// Ruta para actualizar estado del chofer (admin)
router.put("/:id", actualizarChofer);

module.exports = router;
