
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    profilePicture: {
      type: String,
      default: ''
    },
    profilePicturePublicId: {
      type: String,
      default: ''
    },
    isEmailVerified: {
      type: Boolean,
      default: true
    },
    emailOtpHash: {
      type: String,
      default: null
    },
    emailOtpExpires: {
      type: Date,
      default: null
    },
    emailOtpAttempts: {
      type: Number,
      default: 0
    },
    emailOtpResendAt: {
      type: Date,
      default: null
    },
    resetOtpHash: {
      type: String,
      default: null
    },
    resetOtpExpires: {
      type: Date,
      default: null
    },
    resetOtpAttempts: {
      type: Number,
      default: 0
    },
    resetOtpResendAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
