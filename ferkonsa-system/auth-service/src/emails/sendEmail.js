const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, html) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });


//log para verificar a quien va el corre BOORAR LUEGO
console.log("Enviando a:", to);
  await transporter.sendMail({
    from: `"FERKONSA" <${process.env.EMAIL_USER}>`,
    to: String(to),
    subject,
    html
  });
};

module.exports = sendEmail;

