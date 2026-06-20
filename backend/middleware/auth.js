const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // Get token from header
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return res.status(411).json({ success: false, message: 'No authorization token, access denied' });
  }

  // Expect Bearer <token>
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(411).json({ success: false, message: 'Token format is invalid' });
  }

  const token = parts[1];

  try {
    const secret = process.env.JWT_SECRET || 'fallback_secret_for_development_purposes_only';
    const decoded = jwt.verify(token, secret);
    
    // Set user object on request
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Token is not valid or has expired' });
  }
};
