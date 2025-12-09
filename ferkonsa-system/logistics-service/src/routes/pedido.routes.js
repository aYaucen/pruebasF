const express = require("express");
const router = express.Router();
const pool = require("../db/db");

// Ruta para actualizar estado del pedido
router.put("/:id/estado", async (req, res) => {
  const { id } = req.params;
  const { nuevoEstado } = req.body;

  try {
    const result = await pool.query(
      "SELECT estado_entrega FROM pedido WHERE id_pedido = $1",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    const estadoActual = result.rows[0].estado_entrega;

    const secuenciaValida = {
      pendiente: ["en camino"],
      "en camino": ["entregado", "no entregado"]
    };

    if (!secuenciaValida[estadoActual]?.includes(nuevoEstado)) {
      return res.status(400).json({ error: "Secuencia de estados inválida" });
    }

    await pool.query(
      "UPDATE pedido SET estado_entrega = $1 WHERE id_pedido = $2",
      [nuevoEstado, id]
    );

    res.json({ mensaje: "Estado del pedido actualizado correctamente" });
  } catch (err) {
    console.error("Error al actualizar estado del pedido:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;
