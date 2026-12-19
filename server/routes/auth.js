
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const sendEmail = require('../utils/sendEmail');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG and WEBP images are allowed'));
    }
  }
});

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'smartbilling/profile-pictures',
        transformation: [
          { width: 500, height: 500, crop: 'limit' }
        ]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  profilePicture: u.profilePicture || ''
});

const generateOtp = () =>
  crypto.randomInt(100000, 1000000).toString();

const hashOtp = (otp) =>
  crypto.createHash('sha256').update(otp).digest('hex');

const otpExpiry = () =>
  new Date(Date.now() + 5 * 60 * 1000);

const resendTime = () =>
  new Date(Date.now() + 60 * 1000);

const isResendAllowed = (time) =>
  !time || Date.now() >= new Date(time).getTime();

const sendOtpEmail = async (email, otp, purpose) => {
  const subject =
    purpose === 'verify'
      ? 'Verify your SmartBilling email'
      : 'SmartBilling password reset OTP';

  const heading =
    purpose === 'verify'
      ? 'Verify your email address'
      : 'Reset your password';

  await sendEmail({
    to: email,
    subject,
    text: `Your SmartBilling OTP is ${otp}. It expires in 5 minutes.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;color:#222">
        <h2 style="color:#6d4aff">SmartBilling</h2>
        <h3>${heading}</h3>
        <p>Your verification code is:</p>
        <h1 style="letter-spacing:8px;color:#6d4aff">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `
  });
};

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'user', adminCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid role'
      });
    }

    if (
      role === 'admin' &&
      (!process.env.ADMIN_CODE || adminCode !== process.env.ADMIN_CODE)
    ) {
      return res.status(403).json({
        message: 'Wrong admin code'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const exists = await User.findOne({
      email: normalizedEmail
    });

    if (exists) {
      if (exists.isEmailVerified === false) {
        return res.status(409).json({
          message: 'This email is already registered but not verified. Please use the resend OTP option.'
        });
      }

      return res.status(409).json({
        message: 'This email is already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      isEmailVerified: false,
      emailOtpHash: hashOtp(otp),
      emailOtpExpires: otpExpiry(),
      emailOtpAttempts: 0,
      emailOtpResendAt: resendTime()
    });

    try {
      await sendOtpEmail(normalizedEmail, otp, 'verify');
    } catch (emailError) {
      await User.findByIdAndDelete(user._id);
      throw emailError;
    }

    res.status(201).json({
      success: true,
      message: 'OTP sent to your email. Please verify your account.',
      email: normalizedEmail
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'This email is already registered'
      });
    }

    next(err);
  }
});

router.post('/verify-email', async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        message: 'Account not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: 'Email is already verified'
      });
    }

    if (
      !user.emailOtpHash ||
      !user.emailOtpExpires ||
      user.emailOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        message: 'OTP expired. Please request a new OTP.'
      });
    }

    if (user.emailOtpAttempts >= 5) {
      return res.status(429).json({
        message: 'Too many attempts. Please request a new OTP.'
      });
    }

    user.emailOtpAttempts += 1;

    if (user.emailOtpHash !== hashOtp(String(otp).trim())) {
      await user.save();

      return res.status(400).json({
        message: 'Invalid OTP'
      });
    }

    user.isEmailVerified = true;
    user.emailOtpHash = null;
    user.emailOtpExpires = null;
    user.emailOtpAttempts = 0;
    user.emailOtpResendAt = null;

    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully',
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (err) {
    next(err);
  }
});

router.post('/resend-otp', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        message: 'Account not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: 'Email is already verified'
      });
    }

    if (!isResendAllowed(user.emailOtpResendAt)) {
      return res.status(429).json({
        message: 'Please wait before requesting another OTP'
      });
    }

    const otp = generateOtp();

    user.emailOtpHash = hashOtp(otp);
    user.emailOtpExpires = otpExpiry();
    user.emailOtpAttempts = 0;
    user.emailOtpResendAt = resendTime();

    await user.save();
    await sendOtpEmail(user.email, otp, 'verify');

    res.json({
      success: true,
      message: 'A new OTP has been sent to your email'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.isEmailVerified) {
      return res.json({
        success: true,
        message: 'If a verified account exists, a reset OTP will be sent.'
      });
    }

    if (!isResendAllowed(user.resetOtpResendAt)) {
      return res.status(429).json({
        message: 'Please wait before requesting another OTP'
      });
    }

    const otp = generateOtp();

    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpires = otpExpiry();
    user.resetOtpAttempts = 0;
    user.resetOtpResendAt = resendTime();

    await user.save();
    await sendOtpEmail(user.email, otp, 'reset');

    res.json({
      success: true,
      message: 'If a verified account exists, a reset OTP will be sent.'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify-reset-otp', async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.isEmailVerified) {
      return res.status(400).json({
        message: 'Invalid email or OTP'
      });
    }

    if (
      !user.resetOtpHash ||
      !user.resetOtpExpires ||
      user.resetOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        message: 'OTP expired. Please request a new OTP.'
      });
    }

    if (user.resetOtpAttempts >= 5) {
      return res.status(429).json({
        message: 'Too many attempts. Please request a new OTP.'
      });
    }

    user.resetOtpAttempts += 1;

    if (user.resetOtpHash !== hashOtp(String(otp).trim())) {
      await user.save();

      return res.status(400).json({
        message: 'Invalid OTP'
      });
    }

    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    user.resetOtpAttempts = 0;
    user.resetOtpResendAt = null;

    await user.save();

    const resetToken = jwt.sign(
      { id: user._id, purpose: 'password-reset' },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    res.json({
      success: true,
      message: 'OTP verified. You can now reset your password.',
      resetToken
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({
        message: 'Reset token and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        message: 'Invalid or expired reset session. Request a new OTP.'
      });
    }

    if (decoded.purpose !== 'password-reset') {
      return res.status(401).json({
        message: 'Invalid reset token'
      });
    }

    const user = await User.findById(decoded.id);

    if (!user || !user.isEmailVerified) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject: 'Your SmartBilling Password Has Been Changed',
        text: `Hello ${user.name},

Your SmartBilling account password has been changed successfully.

If you made this change, no further action is required.

If you did not make this change, please contact our support team or Directly contact with Nirbhay Mishra immediately.

Thank you,
SmartBilling Team`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;color:#222;border:1px solid #eee;border-radius:12px">
            <h2 style="color:#6d4aff">SmartBilling</h2>
            <h3>Password Changed Successfully!</h3>
            <p>Hello ${user.name},</p>
            <p>Your SmartBilling account password has been changed successfully.</p>
            <p>If you made this change, no further action is required.</p>
            <p style="color:#dc2626">If you did not make this change, please contact our support team immediately or directly contact with Nirbhay Mishra.</p>
            <p>Thank you,<br/>SmartBilling Team</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Password change notification email failed:', emailError.message);
    }

    res.json({
      success: true,
      message: 'Password reset successfully. Confirmation email sent if email delivery succeeded.'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    const ok =
      user && (await bcrypt.compare(password, user.password));

    if (!ok) {
      return res.status(401).json({
        message: 'Incorrect email or password'
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in'
      });
    }

    res.json({
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        message: 'Name is required'
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        message: 'Name must be at least 2 characters'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.name = name.trim();
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: publicUser(user)
    });
  } catch (err) {
    next(err);
  }
});

router.put(
  '/profile-picture',
  protect,
  upload.single('profilePicture'),
  async (req, res, next) => {
    let uploadedPublicId;

    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please select an image'
        });
      }

      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      const result = await uploadToCloudinary(req.file.buffer);
      uploadedPublicId = result.public_id;

      const oldPublicId = user.profilePicturePublicId;

      user.profilePicture = result.secure_url;
      user.profilePicturePublicId = result.public_id;

      await user.save();

      if (oldPublicId) {
        try {
          await cloudinary.uploader.destroy(oldPublicId);
        } catch (deleteError) {
          console.error('Old profile picture deletion failed:', deleteError.message);
        }
      }

      res.json({
        success: true,
        message: 'Profile picture uploaded successfully',
        user: publicUser(user)
      });
    } catch (err) {
      if (uploadedPublicId) {
        try {
          await cloudinary.uploader.destroy(uploadedPublicId);
        } catch (deleteError) {
          console.error('New profile picture cleanup failed:', deleteError.message);
        }
      }

      next(err);
    }
  }
);

router.delete('/profile-picture', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const oldPublicId = user.profilePicturePublicId;

    user.profilePicture = '';
    user.profilePicturePublicId = '';

    await user.save();

    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error('Profile picture deletion failed:', deleteError.message);
      }
    }

    res.json({
      success: true,
      message: 'Profile picture removed successfully',
      user: publicUser(user)
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, (req, res) => {
  res.json({
    user: publicUser(req.user)
  });
});

module.exports = router;
