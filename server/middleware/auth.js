const jwt = require('jsonwebtoken');

function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      if (required) return res.status(401).json({ message: 'Chưa đăng nhập' });
      req.user = null;
      return next();
    }
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (e) {
      if (required) return res.status(401).json({ message: 'Token không hợp lệ' });
      req.user = null;
      next();
    }
  };
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Chưa đăng nhập' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Không đủ quyền truy cập' });
    next();
  };
}

module.exports = { auth, requireRole };
