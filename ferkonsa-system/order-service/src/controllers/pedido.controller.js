const pool = require('../db/db');
const PDFDocument = require('pdfkit');

// Registrar pedido desde el chatbot
const registrarPedido = async (req, res) => {
  const client = await pool.connect();
  try {
    const { direccion, cliente, productos } = req.body;
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO pedido (direccion, cliente, estado)
       VALUES ($1, $2, 'pendiente')
       RETURNING *`,
      [direccion, cliente]
    );
    const pedido = result.rows[0];

    for (const item of productos) {
      await client.query(
        `INSERT INTO detalle_pedido (id_pedido, producto, cantidad)
         VALUES ($1, $2, $3)`,
        [pedido.id_pedido, item.producto, item.cantidad]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ pedido });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ error: 'Error al registrar pedido', detalle: error.message });
  } finally {
    client.release();
  }
};

// Editar pedido: agregar precios
const editarPedido = async (req, res) => {
  const { id_pedido } = req.params;
  const { precio_pedido, precio_entrega } = req.body;
  const total = Number(precio_pedido) + Number(precio_entrega || 0);

  try {
    await pool.query(
      `UPDATE pedido 
       SET precio_pedido = $1, precio_entrega = $2, total = $3, estado = 'generado' 
       WHERE id_pedido = $4`,
      [precio_pedido, precio_entrega, total, id_pedido]
    );
    res.json({ mensaje: `Los precios del pedido ${id_pedido} han sido actualizados y marcado como generado.` });
  } catch (error) {
    res.status(500).json({ error: 'Error al editar pedido', detalle: error.message });
  }
};

// Listar pedidos con detalles
const listarPedidos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, 
        COALESCE(json_agg(json_build_object('producto', d.producto, 'cantidad', d.cantidad))
          FILTER (WHERE d.id_pedido IS NOT NULL), '[]') AS detalles
      FROM pedido p
      LEFT JOIN detalle_pedido d ON p.id_pedido = d.id_pedido
      GROUP BY p.id_pedido
      ORDER BY p.fecha_registro DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al listar pedidos', detalle: error.message });
  }
};

// Obtener historial filtrado
const obtenerHistorial = async (req, res) => {
  try {
    const { estado, desde, hasta, id_chofer, id_vehiculo } = req.query;
    const valores = [];
    let query = `
      SELECT a.id_asignacion, p.id_pedido, TO_CHAR(p.fecha_registro, 'YYYY-MM-DD') AS fecha,
             p.cliente, p.direccion, p.estado, p.total,
             CONCAT(u.nombre, ' ', u.apellido) AS chofer,
             v.placa AS vehiculo
      FROM asignacion a
      JOIN pedido p ON a.id_pedido = p.id_pedido
      JOIN chofer c ON a.id_chofer = c.id_chofer
      JOIN usuario u ON c.id_usuario = u.id_usuario
      JOIN vehiculo v ON a.id_vehiculo = v.id_vehiculo
      WHERE 1 = 1
    `;

    if (estado) {
      valores.push(estado);
      query += ` AND p.estado = $${valores.length}`;
    }

    if (desde) {
      valores.push(desde);
      query += ` AND p.fecha_registro::date >= $${valores.length}`;
    }

    if (hasta) {
      valores.push(hasta);
      query += ` AND p.fecha_registro::date <= $${valores.length}`;
    }

    if (id_chofer) {
      valores.push(id_chofer);
      query += ` AND c.id_chofer = $${valores.length}`;
    }

    if (id_vehiculo) {
      valores.push(id_vehiculo);
      query += ` AND v.id_vehiculo = $${valores.length}`;
    }

    query += ` ORDER BY a.id_asignacion, p.id_pedido, p.fecha_registro DESC`;

    const result = await pool.query(query, valores);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener historial de asignaciones:", error);
    res.status(500).json({
      error: 'Error al obtener historial de asignaciones',
      detalle: error.message,
    });
  }
};

// Exportar pedido en PDF (tipo factura)
const generarFacturaPDF = async (req, res) => {
  const { id } = req.params;

  try {
    const pedidoResult = await pool.query(
      `SELECT * FROM pedido WHERE id_pedido = $1`, [id]
    );

    const detallesResult = await pool.query(
      `SELECT * FROM detalle_pedido WHERE id_pedido = $1`, [id]
    );

    if (pedidoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    const pedido = pedidoResult.rows[0];
    const detalles = detallesResult.rows;

    const doc = new PDFDocument();
    res.setHeader('Content-Disposition', `attachment; filename=pedido_${id}.pdf`);
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    doc.fontSize(18).text(`Factura del Pedido #${id}`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(12)
      .text(`Cliente: ${pedido.cliente}`)
      .text(`Dirección: ${pedido.direccion}`)
      .text(`Fecha: ${new Date(pedido.fecha_registro).toLocaleString()}`)
      .text(`Estado: ${pedido.estado}`)
      .text(`Precio Pedido: $${pedido.precio_pedido || '0.00'}`)
      .text(`Precio Envío: $${pedido.precio_entrega || '0.00'}`)
      .text(`Total: $${pedido.total || '0.00'}`);
    doc.moveDown();

    doc.text('Productos:', { underline: true });
    detalles.forEach(item => {
      doc.text(`- ${item.producto}: ${item.cantidad}`);
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'Error al generar factura PDF', detalle: error.message });
  }
};

const obtenerChoferesParaFiltro = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ch.id_chofer, u.nombre || ' ' || u.apellido AS nombre_completo
      FROM chofer ch
      JOIN usuario u ON ch.id_usuario = u.id_usuario
      WHERE ch.id_estado_general = 1
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener choferes disponibles", detalle: error.message });
  }
};

const obtenerVehiculosParaFiltro = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.id_vehiculo, v.placa
      FROM vehiculo v
      WHERE v.id_estado_general = 1
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener vehículos disponibles", detalle: error.message });
  }
};

const actualizarEstadoPedido = async (req, res) => {
  const { id_pedido } = req.params;
  const { estado } = req.body;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Actualizar el estado del pedido
    await client.query(
      `UPDATE pedido SET estado = $1 WHERE id_pedido = $2`,
      [estado, id_pedido]
    );

    if (estado === "entregado") {
      // Obtener info para insertar en entrega y liberar recursos
      const result = await client.query(`
        SELECT p.*, a.id_chofer, a.id_vehiculo
        FROM pedido p
        JOIN asignacion a ON p.id_pedido = a.id_pedido
        WHERE p.id_pedido = $1
      `, [id_pedido]);

      const pedido = result.rows[0];

      // Insertar en la tabla entrega
      await client.query(`
        INSERT INTO entrega (id_pedido, cliente, direccion, total, id_chofer, id_vehiculo, fecha_entrega)
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
      `, [
        pedido.id_pedido,
        pedido.cliente,
        pedido.direccion,
        pedido.total,
        pedido.id_chofer,
        pedido.id_vehiculo
      ]);

      // Cambiar estado de chofer y camión a disponible
      await client.query(`UPDATE chofer SET id_estado_general = 1 WHERE id_chofer = $1`, [pedido.id_chofer]);
      await client.query(`UPDATE vehiculo SET id_estado_general = 1 WHERE id_vehiculo = $1`, [pedido.id_vehiculo]);
    }

    await client.query("COMMIT");
    res.json({ mensaje: `Estado del pedido ${id_pedido} actualizado a ${estado}` });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ error: "Error al actualizar estado", detalle: error.message });
  } finally {
    client.release();
  }
};

const obtenerNotificaciones = async (req, res) => {
  try {
    const nuevos = await pool.query(
      "SELECT id_pedido, cliente FROM pedido WHERE estado = 'pendiente'"
    );

    const noEntregados = await pool.query(
      "SELECT id_pedido, cliente FROM pedido WHERE estado = 'no entregado'"
    );

    res.json({
      nuevos: nuevos.rows,
      noEntregados: noEntregados.rows
    });
  } catch (err) {
    console.error("❌ Error en notificaciones:", err);
    res.status(500).json({ error: "Error al obtener notificaciones" });
  }
};


module.exports = {
  registrarPedido,
  editarPedido,
  listarPedidos,
  obtenerHistorial,
  generarFacturaPDF,
  obtenerChoferesParaFiltro,
  obtenerVehiculosParaFiltro,
  actualizarEstadoPedido,
  obtenerNotificaciones
};


