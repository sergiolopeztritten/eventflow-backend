const nodemailer = require('nodemailer');

// Transporter singleton — se inicializa una sola vez
let _transporter = null;

function getTransporter() {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT, 10),
      secure: process.env.EMAIL_PORT === '465', // true solo para puerto 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return _transporter;
}

const sendVerificationEmail = async (to, name, token) => {
  const transporter = getTransporter();
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"EventFlow" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Verificá tu cuenta en EventFlow',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #3B82F6;">¡Bienvenido/a a EventFlow, ${name}!</h1>
        <p style="font-size: 16px; color: #374151;">
          Gracias por registrarte. Para activar tu cuenta, hacé clic en el siguiente botón:
        </p>
        <a href="${verificationUrl}"
           style="display: inline-block; background-color: #3B82F6; color: white;
                  padding: 12px 24px; border-radius: 6px; text-decoration: none;
                  font-size: 16px; margin: 16px 0;">
          Verificar cuenta
        </a>
        <p style="color: #6B7280; font-size: 14px;">
          Este enlace expira en 24 horas. Si no creaste una cuenta, ignorá este email.
        </p>
        <hr style="border-color: #E5E7EB;" />
        <p style="color: #9CA3AF; font-size: 12px;">EventFlow — Gestión de eventos</p>
      </div>
    `,
  });
};

const sendWelcomeEmail = async (to, name) => {
  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"EventFlow" <${process.env.EMAIL_USER}>`,
    to,
    subject: '¡Tu cuenta en EventFlow está activa!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #10B981;">¡Cuenta verificada, ${name}!</h1>
        <p style="font-size: 16px; color: #374151;">
          Tu cuenta está activa. Ya podés iniciar sesión y comenzar a gestionar tus eventos.
        </p>
        <a href="${process.env.FRONTEND_URL}/login"
           style="display: inline-block; background-color: #10B981; color: white;
                  padding: 12px 24px; border-radius: 6px; text-decoration: none; font-size: 16px;">
          Ir al inicio de sesión
        </a>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendWelcomeEmail };
