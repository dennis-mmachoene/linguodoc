// src/routes/auth.js
import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/auth/validate
 * Validate Clerk session token and return user info
 */
router.get(
  '/validate',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const user = req.user;

    logger.info(`User ${user.id} session validated`);

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      message: 'Session valid'
    });
  })
);

/**
 * GET /api/auth/user
 * Get current user information
 */
router.get(
  '/user',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const user = req.user;

    res.status(200).json({
      success: true,
      user
    });
  })
);

export default router;