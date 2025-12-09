const sendEmail = require("./sendEmail");

const sendUserApprovalEmail = async (usuario) => {
  const subject = "Tu cuenta ha sido aprobada - FERKONSA";

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
      <h2 style="color: #ff0400;">FERKONSA - Cuenta Aprobada </h2>
      <p>Hola <strong>${usuario.nombre} ${usuario.apellido}</strong>,</p>
      <p>Tu cuenta ha sido <strong>aprobada</strong> por el administrador y ahora puedes iniciar sesión en el sistema.</p>
      <p><strong>Correo:</strong> ${usuario.correo}</p>

      <div style="margin-top: 20px;">
        <a href="http://localhost:5173/login" style="background-color: #ff0400; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Iniciar Sesión
        </a>
      </div>

      <p style="margin-top: 30px;">Gracias por formar parte de FERKONSA.</p>
      <hr />
      <small>Este correo fue generado automáticamente. No respondas a este mensaje.</small>
    </div>
  `;

  await sendEmail(usuario.correo, subject, html);
};

module.exports = sendUserApprovalEmail;
