const pool = require("../db/db");

// Obtener todos los choferes
const getChoferes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ch.id_chofer, us.nombre || ' ' || us.apellido AS nombre_completo, us.correo, ch.id_estado_general
      FROM chofer ch
      JOIN usuario us ON ch.id_usuario = us.id_usuario
      ORDER BY ch.id_chofer ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error al obtener choferes:", err);
    res.status(500).json({ error: "Error al obtener choferes" });
  }
};

// Actualizar estado del chofer (disponible/ocupado)
const actualizarChofer = async (req, res) => {
  const { id } = req.params;
  const { id_estado_general } = req.body;

  try {
    await pool.query(
      "UPDATE chofer SET id_estado_general = $1 WHERE id_chofer = $2",
      [id_estado_general, id]
    );
    res.json({ mensaje: "Estado del chofer actualizado correctamente" });
  } catch (err) {
    console.error("Error al actualizar chofer:", err);
    res.status(500).json({ error: "Error al actualizar chofer" });
  }
};

// Buscar chofer por nombre o apellido
const buscarChoferes = async (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === "") {
    return res.status(400).json({ error: "El parámetro 'query' es requerido." });
  }

  try {
    const result = await pool.query(`
      SELECT ch.id_chofer, us.nombre, us.apellido, us.correo, ch.id_estado_general
      FROM chofer ch
      JOIN usuario us ON ch.id_usuario = us.id_usuario
      WHERE LOWER(us.nombre) LIKE LOWER($1) OR LOWER(us.apellido) LIKE LOWER($1)
      ORDER BY ch.id_chofer ASC
    `, [`%${query}%`]);

    res.json(result.rows);
  } catch (err) {
    console.error("Error al buscar choferes:", err);
    res.status(500).json({ error: "Error al buscar choferes" });
  }
};

// Obtener entregas asignadas (pendientes o en camino)
const getEntregasAsignadas = async (req, res) => {
  console.log("🧪 ID del usuario autenticado:", req.user);
  const idUsuario = req.user.id;

  try {
    // 1. Obtener el ID del chofer desde la tabla chofer
    const choferResult = await pool.query(
      "SELECT id_chofer FROM chofer WHERE id_usuario = $1",
      [idUsuario]
    );

    if (choferResult.rowCount === 0) {
      return res.status(404).json({ error: "Chofer no encontrado" });
    }

    const idChofer = choferResult.rows[0].id_chofer;

    // 2. Obtener las entregas asignadas a ese chofer
    const result = await pool.query(
      `SELECT p.id_pedido, p.direccion, p.estado AS estado, a.id_asignacion
       FROM pedido p
       JOIN asignacion a ON p.id_pedido = a.id_pedido
       WHERE a.id_chofer = $1 AND p.estado IN ('pendiente', 'en camino')`,
      [idChofer]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error al obtener entregas asignadas:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// Obtener historial de entregas del chofer (entregado o no entregado)
const getHistorialEntregas = async (req, res) => {
  const idUsuario = req.user.id;
  const estado = req.query.estado;

  try {
    const choferResult = await pool.query(
      "SELECT id_chofer FROM chofer WHERE id_usuario = $1",
      [idUsuario]
    );

    if (choferResult.rowCount === 0) {
      return res.status(404).json({ error: "Chofer no encontrado" });
    }

    const idChofer = choferResult.rows[0].id_chofer;

    let query = `
      SELECT p.id_pedido, p.direccion, p.cliente, p.estado AS estado, p.fecha_registro
      FROM pedido p
      JOIN asignacion a ON p.id_pedido = a.id_pedido
      WHERE a.id_chofer = $1 AND p.estado IN ('entregado', 'no entregado')
    `;
    let params = [idChofer];

    if (estado === 'entregado' || estado === 'no entregado') {
      query += ` AND p.estado = $2`;
      params.push(estado);
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener historial de entregas:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// Actualizar estado de un pedido por parte del chofer
const actualizarEstadoPedido = async (req, res) => {
  const idPedido = req.params.id;
  const { estado } = req.body;

  const estadosValidos = ['en camino', 'entregado', 'no entregado'];
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  try {
    const idUsuario = req.user.id;
    const choferResult = await pool.query(
      "SELECT id_chofer FROM chofer WHERE id_usuario = $1",
      [idUsuario]
    );

    if (choferResult.rowCount === 0) {
      return res.status(404).json({ error: "Chofer no encontrado" });
    }

    const idChofer = choferResult.rows[0].id_chofer;

    const verificacion = await pool.query(
      `SELECT p.estado AS estado
       FROM pedido p
       JOIN asignacion a ON p.id_pedido = a.id_pedido
       WHERE p.id_pedido = $1 AND a.id_chofer = $2`,
      [idPedido, idChofer]
    );

    if (verificacion.rows.length === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado o no asignado a este chofer' });
    }

    const estadoActual = verificacion.rows[0].estado;
    const transicionesValidas = {
      'pendiente': ['en camino'],
      'en camino': ['entregado', 'no entregado'],
    };

    if (!transicionesValidas[estadoActual]?.includes(estado)) {
      return res.status(400).json({ error: `No se puede cambiar de "${estadoActual}" a "${estado}"` });
    }

    await pool.query(
      `UPDATE pedido SET estado = $1 WHERE id_pedido = $2`,
      [estado, idPedido]
    );

    res.json({ mensaje: `Pedido actualizado a "${estado}"` });
  } catch (error) {
    console.error("Error al actualizar estado del pedido:", error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const obtenerChoferes = async (req, res) => {
  try {
    const { estado } = req.query;

    if (!estado) {
      const result = await pool.query(`
        SELECT ch.id_chofer, us.nombre, us.apellido, ch.id_estado_general
        FROM chofer ch
        JOIN usuario us ON ch.id_usuario = us.id_usuario
        ORDER BY ch.id_chofer ASC
      `);
      return res.json(result.rows);
    }

    // traducir estado textual a id
    const estadoRes = await pool.query(
      "SELECT id_estado_general FROM estado_general WHERE LOWER(descripcion) = $1",
      [estado.toLowerCase()]
    );

    if (estadoRes.rowCount === 0) {
      return res.status(400).json({ error: "Estado no válido" });
    }

    const estadoId = estadoRes.rows[0].id_estado_general;

    const result = await pool.query(`
      SELECT ch.id_chofer, us.nombre, us.apellido, ch.id_estado_general
      FROM chofer ch
      JOIN usuario us ON ch.id_usuario = us.id_usuario
      WHERE ch.id_estado_general = $1
      ORDER BY ch.id_chofer ASC
    `, [estadoId]);

    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener choferes:", error);
    res.status(500).json({ error: "Error al obtener choferes" });
  }
};
const getChoferesDisponibles = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ch.id_chofer, us.nombre, us.apellido
      FROM chofer ch
      JOIN usuario us ON ch.id_usuario = us.id_usuario
      WHERE ch.id_estado_general = 1
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener choferes disponibles:", error);
    res.status(500).json({ error: "Error al obtener choferes disponibles" });
  }
};

module.exports = {
  getChoferes,
  actualizarChofer,
  buscarChoferes,
  getEntregasAsignadas,
  getHistorialEntregas,
  actualizarEstadoPedido,
  obtenerChoferes,
  getChoferesDisponibles
};
