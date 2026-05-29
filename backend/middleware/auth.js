const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  try {
    // Uzmi token iz header-a
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ poruka: 'Nema token-a, pristup odbijen' });
    }

    // Provjeri je li token validan
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ poruka: 'Token nije validan' });
  }
};

module.exports = auth;