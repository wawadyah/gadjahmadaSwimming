import nodemailer from 'nodemailer';

// Konfigurasi transporter menggunakan Ethereal Email (layanan dummy khusus development)
// Jika nanti ke production, ganti dengan host SMTP Gmail, SendGrid, Resend, dsb.

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
      user: 'pdbuh4x5m6tnlf3m@ethereal.email',
      pass: 'qUftBn8eykDRbzzQ3R'
  }
});

// Anda bisa membuat akun ethereal sendiri di https://ethereal.email/create
// Akun di atas hanya contoh (seringkali masih bisa dipakai)

export const sendOTP = async (to: string, otp: string) => {
  try {
    const info = await transporter.sendMail({
      from: '"GSC Admin" <admin@gsc.com>', // sender address
      to, // list of receivers
      subject: 'Verifikasi Akun Manager GSC - Kode OTP', // Subject line
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #198182;">Gadjah Mada Swimming Competition</h2>
          <p>Halo,</p>
          <p>Terima kasih telah mendaftar sebagai Manager. Berikut adalah kode OTP Anda untuk memverifikasi akun:</p>
          <h1 style="letter-spacing: 5px; font-size: 32px; color: #124747; background: #e6f3f3; padding: 10px 20px; display: inline-block; border-radius: 8px;">${otp}</h1>
          <p>Kode ini hanya berlaku selama 5 menit. Jangan berikan kode ini kepada siapa pun.</p>
          <br/>
          <p>Salam hangat,<br/>Tim GSC</p>
        </div>
      `,
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
