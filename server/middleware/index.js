module.exports = {
  protect: require('./auth').protect,
  restrictTo: require('./role').restrictTo,
  validateEmailDomain: require('./validateEmailDomain').validateEmailDomain,
  ALLOWED_EMAIL_DOMAIN: require('./validateEmailDomain').ALLOWED_EMAIL_DOMAIN,
};
