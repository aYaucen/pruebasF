const pool = require('../db/db');

// Asignar pedido a vehículo y chofer
const asignarPedido = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_pedido, id_vehiculo, id_chofer } = req.body;
    //agregado fecha para asignacion
    const fecha_asignacion = new Date();

    await client.query('BEGIN');

    const existe = await client.query(
      `SELECT * FROM asignacion WHERE id_pedido = $1`,
      [id_pedido]
    );
    if (existe.rows.length > 0) {
      throw new Error('El pedido ya está asignado.');
    }

    await client.query(
      `INSERT INTO asignacion (id_pedido, id_vehiculo, id_chofer, fecha_asignacion)
       VALUES ($1, $2, $3, $4)`,
      [id_pedido, id_vehiculo, id_chofer, fecha_asignacion]
    );

    await client.query(
      `UPDATE pedido 
       SET estado = 'asignado'
       WHERE id_pedido = $1`,
      [id_pedido]
    );

    await client.query(
      `UPDATE chofer SET id_estado_general = 2 WHERE id_chofer = $1`,
      [id_chofer]
    );

    await client.query(
      `UPDATE vehiculo SET id_estado_general = 2 WHERE id_vehiculo = $1`,
      [id_vehiculo]
    );

    await client.query('COMMIT');
    res.json({ mensaje: 'Pedido asignado con éxito.' });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ error: 'Error al asignar pedido.', detalle: error.message });
  } finally {
    client.release();
  }
};

const editarAsignacion = async (req, res) => {
  const { id_asignacion } = req.params;
  const { id_vehiculo, id_chofer } = req.body;

  try {
    const result = await pool.query(
      `UPDATE asignacion SET id_vehiculo = $1, id_chofer = $2 WHERE id_asignacion = $3 RETURNING *`,
      [id_vehiculo, id_chofer, id_asignacion]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Asignación no encontrada' });
    }

    res.json({ mensaje: 'Asignación actualizada', asignacion: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Error al editar asignación', detalle: error.message });
  }
};

const eliminarAsignacion = async (req, res) => {
  const { id_asignacion } = req.params;

  try {
    const result = await pool.query(`SELECT id_pedido FROM asignacion WHERE id_asignacion = $1`, [id_asignacion]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Asignación no encontrada' });
    }

    const id_pedido = result.rows[0].id_pedido;

    await pool.query(`DELETE FROM asignacion WHERE id_asignacion = $1`, [id_asignacion]);
    await pool.query(`UPDATE pedido SET estado = 'pendiente' WHERE id_pedido = $1`, [id_pedido]);

    res.json({ mensaje: 'Asignación eliminada y pedido marcado como pendiente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar asignación', detalle: error.message });
  }
};

const cambiarEstadoPedido = async (req, res) => {
  const { id_pedido } = req.params;
  const { nuevo_estado } = req.body;

  try {
    await pool.query(`UPDATE pedido SET estado = $1 WHERE id_pedido = $2`, [nuevo_estado, id_pedido]);
    res.json({ mensaje: `Estado del pedido actualizado a ${nuevo_estado}` });
  } catch (error) {
    res.status(500).json({ error: 'Error al cambiar estado', detalle: error.message });
  }
};

const listarAsignaciones = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.id_asignacion, p.id_pedido, p.cliente, p.direccion, p.estado, p.total,
             v.placa AS vehiculo,
             c.id_chofer, u.nombre || ' ' || u.apellido AS chofer
      FROM asignacion a
      JOIN pedido p ON p.id_pedido = a.id_pedido
      JOIN vehiculo v ON v.id_vehiculo = a.id_vehiculo
      JOIN chofer c ON c.id_chofer = a.id_chofer
      JOIN usuario u ON u.id_usuario = c.id_usuario
      ORDER BY a.id_asignacion DESC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al listar asignaciones', detalle: error.message });
  }
};

// FILTROS DISPONIBLES PARA ASIGNACIÓN
const obtenerChoferesDisponibles = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.id_chofer, u.nombre || ' ' || u.apellido AS nombre_completo
      FROM chofer c
      JOIN usuario u ON c.id_usuario = u.id_usuario
      WHERE c.id_estado_general = 1
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener choferes disponibles', detalle: error.message });
  }
};

const obtenerVehiculosDisponibles = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id_vehiculo, placa FROM vehiculo
      WHERE id_estado_general = 1
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener vehículos disponibles', detalle: error.message });
  }
};

module.exports = {
  asignarPedido,
  editarAsignacion,
  eliminarAsignacion,
  cambiarEstadoPedido,
  listarAsignaciones,
  obtenerChoferesDisponibles,
  obtenerVehiculosDisponibles
};
