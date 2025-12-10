// utils/sendMail.js
const nodemailer = require('nodemailer');

let transport;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transport = nodemailer.createTransport({
    service: 'Gmail', //  or SMTP host/port
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

module.exports = async function sendMail(to, subject, text) {
  if (!transport) {
    // Development fallback
    return console.log('[DEV-MAIL]', { to, subject, text });
  }
  return transport.sendMail({
    from: '"Kitchnix" <no-reply@kitchnix.com>',
    to,
    subject,
    text,
  });
};
