import nodemailer from 'nodemailer';

// Konfigurasi transporter menggunakan Gmail SMTP
// Pastikan environment variable GMAIL_APP_PASSWORD sudah diisi di .env
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true untuk port 465, false untuk port 587
  auth: {
    user: process.env.GMAIL_USER || 'it.gscugm@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD, // App Password dari Google Account
  },
});

export const sendOTP = async (to: string, otp: string) => {
  try {
    const info = await transporter.sendMail({
      from: '"GSC IT" <it.gscugm@gmail.com>',
      to, // list of receivers
      subject: 'Verifikasi Akun Manager GSC - Kode OTP', // Subject line
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #198182;">Gadjah Mada Swimming Competition</h2>
          <p>Halo,</p>
          <p>Terima kasih telah mendaftar sebagai Manager. Berikut adalah kode OTP Anda untuk memverifikasi akun:</p>
          <h1 style="letter-spacing: 5px; font-size: 32px; color: #124747; background: #e6f3f3; padding: 10px 20px; display: inline-block; border-radius: 8px;">${otp}</h1>
          <p>Kode ini hanya berlaku selama 15 menit. Jangan berikan kode ini kepada siapa pun.</p>
          <br/>
          <p>Salam hangat,<br/>Tim GSC</p>
        </div>
      `,
    });

    console.log('Message sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
