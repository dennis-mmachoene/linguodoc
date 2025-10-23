// src/middleware/auth.js
import { requireAuth, getUserId, getClerkUser } from '../config/clerk.js';
import { supabase, TABLES } from '../config/supabase.js';

// Middleware to require authentication and sync user to database
export const authenticateUser = [
  requireAuth,
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      
      if (!userId) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'User ID not found in request' 
        });
      }

      // Fetch user details from Clerk
      const clerkUser = await getClerkUser(userId);
      
      if (!clerkUser) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Could not fetch user details' 
        });
      }

      // Sync user to Supabase database (upsert)
      const { data: user, error } = await supabase
        .from(TABLES.USERS)
        .upsert({
          id: clerkUser.id,
          email: clerkUser.email,
          name: clerkUser.fullName,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error syncing user to database:', error);
        return res.status(500).json({ 
          error: 'Database error',
          message: 'Could not sync user data' 
        });
      }

      // Attach user to request object
      req.user = user;
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(500).json({ 
        error: 'Authentication failed',
        message: error.message 
      });
    }
  }
];

// Optional authentication - doesn't fail if no auth token
export const optionalAuth = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    
    if (userId) {
      const clerkUser = await getClerkUser(userId);
      if (clerkUser) {
        req.user = clerkUser;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

export default { authenticateUser, optionalAuth };