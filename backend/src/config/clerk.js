// src/config/clerk.js
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
  throw new Error('Missing Clerk configuration. Check your .env file.');
}

// Export Clerk configuration
export const clerkConfig = {
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY
};

// Middleware to require authentication on routes
export const requireAuth = ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY
});

// Helper function to get user ID from Clerk auth
export function getUserId(req) {
  return req.auth?.userId || null;
}

// Helper function to get user data from Clerk
export async function getClerkUser(userId) {
  try {
    const { clerkClient } = await import('@clerk/clerk-sdk-node');
    const user = await clerkClient.users.getUser(userId);
    return {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim()
    };
  } catch (error) {
    console.error('Error fetching Clerk user:', error);
    return null;
  }
}

export default clerkConfig;