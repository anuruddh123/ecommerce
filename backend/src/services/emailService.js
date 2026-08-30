import nodemailer from 'nodemailer';

let transporter = null;

const isPlaceholder = (val) => {
  if (!val) return true;
  const v = String(val).toLowerCase();
  return v.includes('your_email') || v.includes('your_gmail') || v.includes('example.com');
};

const createTransporter = () => {
  const user = process.env.SMTP_USER || process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;

  if (user && pass && !isPlaceholder(user) && !isPlaceholder(pass)) {
    const cleanPass = String(pass).replace(/\s+/g, '');
    const cleanUser = String(user).trim();

    // Use Gmail service if user is gmail.com or SMTP_SERVICE is gmail
    if (process.env.SMTP_SERVICE === 'gmail' || cleanUser.endsWith('@gmail.com')) {
      console.log(`[Email Service] Initializing Gmail Transporter for: ${cleanUser}`);
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: cleanUser,
          pass: cleanPass,
        },
      });
    }

    // Standard SMTP host
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    return nodemailer.createTransport({
      host: host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: cleanUser,
        pass: cleanPass,
      },
    });
  }
  return null;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!transporter) {
      transporter = createTransporter();
    }

    const fromAddress = process.env.EMAIL_FROM || process.env.FROM_EMAIL || '"ShopVista" <anuruddhtiwari2022@gmail.com>';

    if (transporter) {
      try {
        const info = await transporter.sendMail({
          from: fromAddress,
          to,
          subject,
          text: text || '',
          html,
        });
        console.log(`\n======================================================`);
        console.log(`✅ [LIVE EMAIL SENT SUCCESSFULLY]`);
        console.log(`To        : ${to}`);
        console.log(`Subject   : ${subject}`);
        console.log(`MessageId : ${info.messageId}`);
        console.log(`======================================================\n`);
        return { success: true, messageId: info.messageId, mode: 'smtp' };
      } catch (smtpErr) {
        console.error(`❌ [Email Service SMTP Error] ${smtpErr.message}`);
      }
    }

    // Dev mode fallback log
    console.log(`\n======================================================`);
    console.log(`📧 [EMAIL DISPATCH CONSOLE LOG]`);
    console.log(`To      : ${to}`);
    console.log(`Subject : ${subject}`);
    if (text) console.log(`Body    :\n${text}`);
    console.log(`======================================================\n`);
    return { success: true, simulated: true, mode: 'simulation' };
  } catch (error) {
    console.error('[Email Service Error]', error.message);
    return { success: true, error: error.message, simulated: true };
  }
};

/**
 * Send Account Email Verification Link
 */
export const sendAccountVerificationEmail = async (email, name, verifyLink, token) => {
  const subject = `🎉 Verify Your ShopVista Account Email`;
  const link5176 = `http://localhost:5176/auth/verify-email?token=${token}`;
  const link5173 = `http://localhost:5173/auth/verify-email?token=${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0f172a; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">⚡ ShopVista</h1>
        <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Welcome & Account Verification</p>
      </div>
      
      <div style="background: rgba(255, 255, 255, 0.05); padding: 28px; border-radius: 14px; margin-bottom: 24px;">
        <h2 style="color: #ffffff; font-size: 18px; margin-top: 0;">Welcome, ${name || 'Valued Customer'}! 👋</h2>
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          Thank you for creating an account with ShopVista using <strong>${email}</strong>.
        </p>
        
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          Please verify your email address to activate your account and start shopping right away:
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyLink}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #06b6d4 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; letter-spacing: 0.5px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
            ✓ Verify Email & Activate Account →
          </a>
        </div>

        <div style="background: rgba(0, 0, 0, 0.2); padding: 16px; border-radius: 10px; margin-top: 20px; font-size: 12px; color: #94a3b8;">
          <p style="margin: 0 0 8px 0; color: #cbd5e1; font-weight: 600;">Direct Link / Port Options:</p>
          <p style="margin: 0 0 6px 0;">• Primary Link: <a href="${verifyLink}" style="color: #34d399; word-break: break-all;">${verifyLink}</a></p>
          <p style="margin: 0 0 6px 0;">• If on Port 5176: <a href="${link5176}" style="color: #34d399; word-break: break-all;">${link5176}</a></p>
          <p style="margin: 0;">• If on Port 5173: <a href="${link5173}" style="color: #34d399; word-break: break-all;">${link5173}</a></p>
        </div>

        <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.1); margin: 20px 0;" />

        <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">
          ⚠️ This link is valid for <strong>24 hours</strong>. If you did not create this account, you can safely ignore this email.
        </p>
      </div>

      <div style="text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 16px; color: #64748b; font-size: 12px;">
        © ${new Date().getFullYear()} ShopVista E-Commerce Inc. All rights reserved.
      </div>
    </div>
  `;

  const text = `Hello ${name || 'Customer'},\n\nWelcome to ShopVista!\n\nPlease verify your email address by clicking the following link:\n${verifyLink}\n\nThis link is valid for 24 hours.`;

  return sendEmail({ to: email, subject, html, text });
};

/**
 * Send Password Reset Link Email
 */
export const sendPasswordResetEmail = async (email, name, resetLink, token) => {
  const subject = `🔐 Reset Your ShopVista Password`;
  const link5176 = `http://localhost:5176/auth/reset-password?token=${token}`;
  const link5173 = `http://localhost:5173/auth/reset-password?token=${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0f172a; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">⚡ ShopVista</h1>
        <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Password Reset Request</p>
      </div>
      
      <div style="background: rgba(255, 255, 255, 0.05); padding: 28px; border-radius: 14px; margin-bottom: 24px;">
        <h2 style="color: #ffffff; font-size: 18px; margin-top: 0;">Hello, ${name || 'Valued Customer'}!</h2>
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          We received a request to reset your password for your ShopVista account (<strong>${email}</strong>).
        </p>
        
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          Click the button below to choose a new password:
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; letter-spacing: 0.5px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);">
            Reset Password Now →
          </a>
        </div>

        <div style="background: rgba(0, 0, 0, 0.2); padding: 16px; border-radius: 10px; margin-top: 20px; font-size: 12px; color: #94a3b8;">
          <p style="margin: 0 0 8px 0; color: #cbd5e1; font-weight: 600;">Direct Link / Port Options:</p>
          <p style="margin: 0 0 6px 0;">• Primary Link: <a href="${resetLink}" style="color: #818cf8; word-break: break-all;">${resetLink}</a></p>
          <p style="margin: 0 0 6px 0;">• If on Port 5176: <a href="${link5176}" style="color: #818cf8; word-break: break-all;">${link5176}</a></p>
          <p style="margin: 0;">• If on Port 5173: <a href="${link5173}" style="color: #818cf8; word-break: break-all;">${link5173}</a></p>
        </div>

        <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.1); margin: 20px 0;" />

        <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">
          ⚠️ This link is valid for <strong>60 minutes</strong>. If you did not request this password reset, please ignore this email and your account remains secure.
        </p>
      </div>

      <div style="text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 16px; color: #64748b; font-size: 12px;">
        © ${new Date().getFullYear()} ShopVista E-Commerce Inc. All rights reserved.
      </div>
    </div>
  `;

  const text = `Hello ${name || 'Customer'},\n\nWe received a request to reset your password for your ShopVista account.\n\nPlease reset your password using the following link:\n${resetLink}\n\nThis link is valid for 60 minutes.\nIf you did not request this, please ignore this email.`;

  return sendEmail({ to: email, subject, html, text });
};

/**
 * Send Password Change Confirmation Email
 */
export const sendPasswordChangeConfirmation = async (email, name) => {
  const subject = `✅ Password Changed Successfully - ShopVista`;
  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0f172a; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #10b981; margin: 0; font-size: 26px;">✓ Security Alert</h1>
      </div>
      
      <div style="background: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px;">
        <h2 style="color: #ffffff; font-size: 18px; margin-top: 0;">Hello, ${name || 'Customer'}!</h2>
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          Your ShopVista account password for <strong>${email}</strong> was successfully changed on <strong>${new Date().toLocaleString()}</strong>.
        </p>
        <p style="color: #cbd5e1; font-size: 14px;">
          You can now login with your new password.
        </p>
      </div>
    </div>
  `;
  const text = `Your ShopVista password for ${email} was successfully updated.`;
  return sendEmail({ to: email, subject, html, text });
};
