// src/config/supabase.js
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase configuration. Check your .env file.');
}

// Create Supabase client with service role key for backend operations
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Storage bucket names
export const STORAGE_BUCKETS = {
  ORIGINAL_DOCUMENTS: 'original-documents',
  TRANSLATED_DOCUMENTS: 'translated-documents'
};

// Initialize storage buckets
export async function initializeStorageBuckets() {
  try {
    const bucketsToCreate = Object.values(STORAGE_BUCKETS);
    
    for (const bucketName of bucketsToCreate) {
      const { data: existingBucket, error: listError } = await supabase
        .storage
        .getBucket(bucketName);

      if (!existingBucket) {
        const { data, error } = await supabase.storage.createBucket(bucketName, {
          public: false,
          fileSizeLimit: 10485760 // 10MB
        });

        if (error && error.message !== 'Bucket already exists') {
          console.error(`Error creating bucket ${bucketName}:`, error);
        } else {
          console.log(`Bucket ${bucketName} created successfully`);
        }
      }
    }
  } catch (error) {
    console.error('Error initializing storage buckets:', error);
  }
}

// Database table names
export const TABLES = {
  USERS: 'users',
  TRANSLATIONS: 'translations'
};

export default supabase;