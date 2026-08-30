import crypto from 'crypto';
import { db } from '../config/db.js';
import { generateToken } from '../middleware/auth.js';
import {
  sendAccountVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordChangeConfirmation,
} from '../services/emailService.js';

/**
 * Register with Email Verification Flow
 */
export const register = (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide full name, email, and password' });
    }

    const trimmedName = name.trim();
    if (trimmedName.length > 20) {
      return res.status(400).json({ success: false, message: 'Username / Name must not exceed 20 characters' });
    }

    if (trimmedName.length < 2) {
      return res.status(400).json({ success: false, message: 'Username / Name must be at least 2 characters' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = db.users.find(u => u.email?.toLowerCase() === cleanEmail);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'This email is already registered. Please sign in.' });
    }

    // Generate 32-byte hex token for email verification (valid 24h)
    const emailVerifyToken = crypto.randomBytes(32).toString('hex');
    const emailVerifyExpires = Date.now() + 24 * 60 * 60 * 1000;

    const newUser = {
      _id: `usr${Date.now()}`,
      name: trimmedName,
      email: cleanEmail,
      password,
      phone: phone ? phone.trim() : '',
      emailVerified: false,
      emailVerifyToken,
      emailVerifyExpires,
      role: 'user',
      active: true,
      createdAt: new Date().toISOString(),
      avatar: null,
      totalOrders: 0,
      totalSpent: 0,
    };

    db.users.push(newUser);
    db.save();

    // Dynamically detect client origin (port 5176, 5173, etc.)
    const reqOrigin = req.headers.origin || (req.headers.referer ? new URL(req.headers.referer).origin : null);
    const frontendUrl = reqOrigin || process.env.FRONTEND_URL || 'http://localhost:5176';
    const verifyLink = `${frontendUrl}/auth/verify-email?token=${emailVerifyToken}`;

    // Send verification email in background
    setImmediate(async () => {
      try {
        await sendAccountVerificationEmail(newUser.email, newUser.name, verifyLink, emailVerifyToken);
      } catch (err) {
        console.error('[Registration Email Error]:', err.message);
      }
    });

    const { password: _, emailVerifyToken: __, emailVerifyExpires: ___, ...userWithoutPass } = newUser;

    return res.status(201).json({
      success: true,
      message: `Verification link sent to ${newUser.email}. Please check your email to activate your account!`,
      verifyLink, // For instant one-click testing in development
      token: emailVerifyToken,
      data: { user: userWithoutPass },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Verify Email Endpoint
 * Triggered when user clicks the verification link in their email
 */
export const verifyEmail = (req, res) => {
  try {
    const token = req.query.token || req.body.token;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required' });
    }

    const user = db.users.find(u =>
      u.emailVerifyToken === token.trim() &&
      u.emailVerifyExpires &&
      Date.now() <= u.emailVerifyExpires
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Verification link is invalid or has expired. Please request a new link.'
      });
    }

    // Activate user email
    user.emailVerified = true;
    delete user.emailVerifyToken;
    delete user.emailVerifyExpires;
    db.save();

    const jwtToken = generateToken(user);
    const { password: _, ...userWithoutPass } = user;

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully! Welcome to ShopVista 🎉',
      data: { user: userWithoutPass, token: jwtToken },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Resend Email Verification Link
 */
export const resendVerification = (req, res) => {
  try {
    const { email } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: 'Please provide your email address' });
    }

    const user = db.users.find(u => u.email?.toLowerCase() === cleanEmail);
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ success: false, message: 'This email is already verified. Please sign in.' });
    }

    const emailVerifyToken = crypto.randomBytes(32).toString('hex');
    user.emailVerifyToken = emailVerifyToken;
    user.emailVerifyExpires = Date.now() + 24 * 60 * 60 * 1000;
    db.save();

    const reqOrigin = req.headers.origin || (req.headers.referer ? new URL(req.headers.referer).origin : null);
    const frontendUrl = reqOrigin || process.env.FRONTEND_URL || 'http://localhost:5176';
    const verifyLink = `${frontendUrl}/auth/verify-email?token=${emailVerifyToken}`;

    setImmediate(async () => {
      try {
        await sendAccountVerificationEmail(user.email, user.name, verifyLink, emailVerifyToken);
      } catch (err) {
        console.error('[Resend Verification Email Error]:', err.message);
      }
    });

    return res.status(200).json({
      success: true,
      message: `A new verification link has been sent to ${user.email}.`,
      verifyLink,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Login Endpoint
 */
export const login = (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const identifier = (email || phone || '').trim();

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please enter your email/phone and password' });
    }

    const cleanPhone = identifier.replace(/\D/g, '').slice(-10);

    const user = db.users.find(u => {
      const matchEmail = u.email?.toLowerCase() === identifier.toLowerCase();
      const matchPhone = cleanPhone.length === 10 && u.phone && u.phone.replace(/\D/g, '').slice(-10) === cleanPhone;
      return (matchEmail || matchPhone) && u.password === password;
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check your email/phone and password.' });
    }

    if (!user.active) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
    }

    // Check if email is verified
    if (user.emailVerified === false) {
      return res.status(403).json({
        success: false,
        unverified: true,
        email: user.email,
        message: 'Please verify your email address to activate your account. Check your inbox for the link.',
      });
    }

    const token = generateToken(user);
    const { password: _, resetPasswordToken: __, resetPasswordExpires: ___, emailVerifyToken: ____, emailVerifyExpires: _____, ...userWithoutPass } = user;

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { user: userWithoutPass, token },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Forgot Password via Direct Email Link
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: 'Please enter your registered email address' });
    }

    const user = db.users.find(u => u.email?.toLowerCase() === cleanEmail);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address. Please check and try again.'
      });
    }

    // Generate secure 32-byte hex token (valid for 1 hour)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 60 minutes

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpires;
    db.save();

    // Dynamically detect client origin (port 5176, 5173, domain, etc.)
    const reqOrigin = req.headers.origin || (req.headers.referer ? new URL(req.headers.referer).origin : null);
    const frontendUrl = reqOrigin || process.env.FRONTEND_URL || 'http://localhost:5176';
    const resetLink = `${frontendUrl}/auth/reset-password?token=${resetToken}`;

    // Send HTTP 200 response immediately to prevent ANY browser connection resets
    res.status(200).json({
      success: true,
      message: `Password reset link has been sent to ${user.email}. Check your inbox!`,
      resetLink, // For instant one-click testing
      token: resetToken,
    });

    // Send email with the direct reset link via Gmail SMTP in background
    setImmediate(async () => {
      try {
        const emailResult = await sendPasswordResetEmail(user.email, user.name, resetLink, resetToken);
        console.log(`[Forgot Password] Email dispatched to ${user.email}:`, emailResult);
      } catch (e) {
        console.error('[Background Email Error]:', e.message);
      }
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
};

/**
 * Verify Reset Password Token
 */
export const verifyResetToken = (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Reset token is required' });
    }

    const user = db.users.find(u =>
      u.resetPasswordToken === token.trim() &&
      u.resetPasswordExpires &&
      Date.now() <= u.resetPasswordExpires
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link is invalid or has expired. Please request a new link.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Token is valid',
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reset Password via Direct Email Token
 */
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    const user = db.users.find(u =>
      u.resetPasswordToken === token.trim() &&
      u.resetPasswordExpires &&
      Date.now() <= u.resetPasswordExpires
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link is invalid or has expired. Please request a new link.'
      });
    }

    // Update password and clear reset tokens
    user.password = newPassword;
    delete user.resetPasswordToken;
    delete user.resetPasswordExpires;
    delete user.resetCode;
    delete user.resetCodeExpires;
    db.save();

    if (user.email) {
      sendPasswordChangeConfirmation(user.email, user.name).catch(err => {
        console.error('[Password Confirmation Email Error]:', err.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully! You can now log in with your new password.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = (req, res) => {
  try {
    const { password: _, resetPasswordToken: __, resetPasswordExpires: ___, emailVerifyToken: ____, emailVerifyExpires: _____, ...userWithoutPass } = req.user;
    res.status(200).json({
      success: true,
      data: userWithoutPass,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = (req, res) => {
  try {
    const userIndex = db.users.findIndex(u => u._id === req.user._id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, phone, avatar } = req.body;
    if (name) {
      const trimmed = name.trim();
      if (trimmed.length > 20) {
        return res.status(400).json({ success: false, message: 'Username / Name must not exceed 20 characters' });
      }
      db.users[userIndex].name = trimmed;
    }
    if (phone !== undefined) db.users[userIndex].phone = phone;
    if (avatar !== undefined) db.users[userIndex].avatar = avatar;

    db.save();

    const { password: _, resetPasswordToken: __, resetPasswordExpires: ___, emailVerifyToken: ____, emailVerifyExpires: _____, ...updatedUser } = db.users[userIndex];
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
