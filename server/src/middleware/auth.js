import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Bounded O(1) TTL cache to eliminate redundant User DB lookups per API request
const USER_CACHE_TTL_MS = 60_000;
const MAX_CACHE_SIZE = 500;
const userCache = new Map();

function getCachedUser(userId) {
  const entry = userCache.get(userId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    userCache.delete(userId);
    return null;
  }
  return entry.user;
}

function setCachedUser(userId, user) {
  if (userCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = userCache.keys().next().value;
    if (oldestKey) userCache.delete(oldestKey);
  }
  userCache.set(userId, { user, expiresAt: Date.now() + USER_CACHE_TTL_MS });
}

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = String(decoded.id);

    const bypassCache = req.baseUrl === '/api/auth' && req.path === '/me';
    if (!bypassCache) {
      const cached = getCachedUser(userId);
      if (cached) {
        req.user = cached;
        return next();
      }
    }

    const user = await User.findById(userId)
      .select('_id name email businessName phone createdAt')
      .lean();
    if (!user) {
      userCache.delete(userId);
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    setCachedUser(userId, user);
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
  }
};
