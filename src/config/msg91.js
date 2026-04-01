'use strict';

const axios = require('axios');

/**
 * Send an OTP to a mobile number via MSG91.
 * @param {string} mobile  - 10-digit Indian mobile number (without country code)
 * @param {string} otp     - 6-digit OTP string
 * @returns {Promise<object>} MSG91 API response data
 */
async function sendOTP(mobile, otp) {
  const apiKey      = process.env.MSG91_API_KEY;
  const senderId    = process.env.MSG91_SENDER_ID || 'DRCASH';
  const templateId  = process.env.MSG91_TEMPLATE_ID;

  if (!apiKey || !templateId) {
    throw new Error('MSG91 configuration missing: check MSG91_API_KEY and MSG91_TEMPLATE_ID env vars');
  }

  // MSG91 OTP API v5
  const url = 'https://api.msg91.com/api/v5/otp';

  const params = {
    template_id: templateId,
    mobile:      `91${mobile}`,   // prepend India country code
    authkey:     apiKey,
    otp,
  };

  const response = await axios.post(url, null, { params });
  return response.data;
}

module.exports = { sendOTP };
