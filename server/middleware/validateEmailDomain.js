/**
 * Validates that email belongs to allowed college domain
 * Used in auth controller before registration/login
 */
const ALLOWED_DOMAIN = process.env.ALLOWED_EMAIL_DOMAIN || 'walchandsangli.ac.in';

const validateEmailDomain = (email) => {
  if (!email || typeof email !== 'string') return false;
  const domain = email.trim().toLowerCase().split('@')[1];
  return domain === ALLOWED_DOMAIN;
};

module.exports = { validateEmailDomain, ALLOWED_DOMAIN };
