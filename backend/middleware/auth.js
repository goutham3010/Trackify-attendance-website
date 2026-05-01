const jwt = require('jsonwebtoken');

// A secret key should typically come from environment variables.
// Since it's not defined in the user's .env initially, we'll provide a fallback.
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here';

const authMiddleware = (req, res, next) => {
    // Get the token from the Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verify the token
        const decoded = jwt.verify(token, JWT_SECRET);
        // Add the decoded user payload to the request object
        req.user = decoded;
        next(); // Proceed to the next middleware or route handler
    } catch (err) {
        res.status(403).json({ error: 'Invalid or expired token.' });
    }
};

module.exports = authMiddleware;
