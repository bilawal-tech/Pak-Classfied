const { authenticate } = require('./authMiddleware');

// logged in AND admin
const isAdmin = (req, res, next) =>
    req.user.Role === 'admin' ? next() : res.status(403).json({ message: 'Admin only' });

module.exports = [authenticate, isAdmin];
