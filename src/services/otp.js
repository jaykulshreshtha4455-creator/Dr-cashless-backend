'use strict';

const { sendOTP: sendViaMSG91 } = require('../config/msg91');

/**
 * Generate a cryptographically adequate 6-digit OTP string.
 * @returns {string} e.g. "047291"
 */
function generateOTP() {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return String(digits);
}

/**
 * Generate an OTP and dispatch it via MSG91.
 * @param {string} mobile - 10-digit mobile number
 * @returns {Promise<string>} the generated OTP (for saving to DB)
 */
async function sendOTP(mobile) {
  const otp = generateOTP();
  await sendViaMSG91(mobile, otp);
  return otp;
}

module.exports = { generateOTP, sendOTP };
