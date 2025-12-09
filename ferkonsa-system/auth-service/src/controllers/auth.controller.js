const pool = require('../db/db');
const generateToken = require('../utils/generateToken');
const sendApprovalEmail = require('../emails/approvalEmail');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const sendEmail = require('../emails/sendEmail');



exports.register = async (req, res) => {
  try {
    const { nombre, apellido, correo, contraseña, rol } = req.body;

    //Validacion de campos obligatorios
    if (!nombre || !apellido || !correo || !contraseña || !rol) {
      return res.status(400).json({ error: "Todos los campos son obligatorios." });
    }

    // Validacion formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({ error: "El correo ingresado no es válido." });
    }

    // Validacion seguridad de la contraseña
    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPassword.test(contraseña)) {
      return res.status(400).json({
        error:
          "La contraseña debe tener al menos 8 caracteres, incluyendo una mayúscula, una minúscula, un número y un carácter especial.",
      });
    }

    //Verificar si el correo ya está registrado
    const userExists = await pool.query(
      "SELECT 1 FROM usuario WHERE correo = $1",
      [correo]
    );
    if (userExists.rowCount > 0) {
      return res.status(400).json({ error: "Ya existe un usuario registrado con este correo." });
    }

    // btener ID del rol
    const rolResult = await pool.query(
      "SELECT id_rol FROM rol WHERE descripcion ILIKE $1",
      [rol]
    );

    if (rolResult.rowCount === 0) {
      return res.status(400).json({ error: "Rol no válido" });
    }

    const idRol = rolResult.rows[0].id_rol;

    // Insertar nuevo usuario
    const result = await pool.query(
      `INSERT INTO usuario (nombre, apellido, correo, contraseña, id_rol, id_estado_usuario)
       VALUES ($1, $2, $3, crypt($4, gen_salt('bf')), $5,
       (SELECT id_estado_usuario FROM estado_usuario WHERE LOWER(descripcion) = 'pendiente'))
       RETURNING *`,
      [nombre, apellido, correo, contraseña, idRol]
    );

    const usuario = result.rows[0];

    // Obtener rol para el correo
    const rolDescripcion = await pool.query(
      `SELECT descripcion FROM rol WHERE id_rol = $1`,
      [usuario.id_rol]
    );

    const rolTexto = rolDescripcion.rows[0]?.descripcion || 'desconocido';

    // Enviar correo de aprobación
    const token = generateToken({ id: usuario.id_usuario, rol: rolTexto });
    await sendApprovalEmail({ ...usuario, rol: rolTexto }, token);

    res.status(201).json({ mensaje: 'Usuario registrado y correo enviado al superadmin' });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
};



exports.login = async (req, res) => {
  try {
    const { correo, contraseña } = req.body;

    // Validar campos vacíos
    if (!correo || !contraseña) {
      return res.status(400).json({ error: "Correo y contraseña son obligatorios." });
    }

    // Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({ error: "El correo ingresado no es válido." });
    }

    // Buscar usuario por correo
    const result = await pool.query(
      `SELECT u.*, r.descripcion as rol_desc, e.descripcion as estado_desc
       FROM usuario u
       JOIN rol r ON u.id_rol = r.id_rol
       JOIN estado_usuario e ON u.id_estado_usuario = e.id_estado_usuario
       WHERE correo = $1`,
      [correo]
    );

    const usuario = result.rows[0];
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    // Verificar contraseña
    const esValida = await bcrypt.compare(contraseña, usuario.contraseña);
    if (!esValida) {
      return res.status(401).json({ error: 'Contraseña incorrecta.' });
    }

    // Verificar estado del usuario
    if (usuario.estado_desc.toLowerCase() !== 'activo') {
      return res.status(403).json({ error: 'Usuario no aprobado aún.' });
    }

    // 🔑 Generar token JWT
    const token = jwt.sign(
      {
        id: usuario.id_usuario,
        correo: usuario.correo,
        rol: usuario.rol_desc
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Incluir ID chofer si aplica
    let id_chofer = null;
    if (usuario.rol_desc.toLowerCase() === 'chofer') {
      const choferRes = await pool.query(
        `SELECT id_chofer FROM chofer WHERE id_usuario = $1`,
        [usuario.id_usuario]
      );
      if (choferRes.rows.length > 0) {
        id_chofer = choferRes.rows[0].id_chofer;
      }
    }

    // Respuesta completa
    res.json({
      token,
      usuario: {
        id: usuario.id_usuario,
        id_rol: usuario.id_rol,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol_desc,
        id_chofer
      }
    });

  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ error: 'Error interno en el login.' });
  }
};

exports.recuperarPassword = async (req, res) => {
  try {
    const { correo } = req.body;

    const result = await pool.query(
      'SELECT * FROM usuario WHERE correo = $1',
      [correo]
    );

    const usuario = result.rows[0];

    console.log("📩 Usuario encontrado para recuperación:", usuario); // Agregar este log

    if (!usuario) {
      return res.status(404).json({ error: 'Correo no registrado' });
    }

    const token = jwt.sign({ id: usuario.id_usuario }, process.env.JWT_SECRET, { expiresIn: '15m' });

    const url = `${process.env.RESET_PASSWORD_URL}/${token}`;
    const html = `
      <h2>Recuperación de contraseña</h2>
      <p>Haz clic en el botón para restablecer tu contraseña:</p>
      <a href="${url}" style="padding:10px 20px;background:#ff0400;color:white;text-decoration:none;border-radius:6px;">Restablecer contraseña</a>
      <p>Este enlace es válido por 15 minutos.</p>
    `;

    await sendEmail(usuario.correo, 'Recuperar contraseña', html);
    res.json({ mensaje: 'Se ha enviado un correo para recuperar tu contraseña' });
  } catch (error) {
    console.error('rror al enviar recuperación:', error.message);
    res.status(500).json({ error: 'Error en el proceso de recuperación' });
  }
};

exports.restablecerPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { nuevaContrasena } = req.body;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hashed = await bcrypt.hash(nuevaContrasena, 10);

    await pool.query(
      'UPDATE usuario SET contraseña = $1 WHERE id_usuario = $2',
      [hashed, decoded.id]
    );

    res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error al restablecer:', error.message);
    res.status(400).json({ error: 'Token inválido o expirado' });
  }
};