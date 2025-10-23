// ============================================
// src/components/auth/RegisterForm.jsx
// ============================================
import React from 'react';
import { SignUp } from '@clerk/clerk-react';

const RegisterForm = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Get started</h2>
          <p className="mt-2 text-sm text-gray-600">
            Create your LinguoDoc account
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <SignUp
            appearance={{
              elements: {
                rootBox: 'mx-auto',
                card: 'shadow-none',
              },
            }}
            redirectUrl="/dashboard"
            signInUrl="/login"
          />
        </div>

        <div className="text-center">
          <p className="text-xs text-gray-500">
            By signing up, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;