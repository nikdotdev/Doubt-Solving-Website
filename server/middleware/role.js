/**
 * Middleware: Restrict route to specific role(s)
 * Use after protect middleware
 * @param  {...string} roles - Allowed roles e.g. 'student', 'teacher'
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission for this action.' });
    }
    next();
  };
};

module.exports = { restrictTo };
