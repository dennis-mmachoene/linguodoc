// src/components/auth/LoginForm.jsx
import React from 'react';
import { SignIn } from '@clerk/clerk-react';

const LoginForm = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your LinguoDoc account
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <SignIn
            appearance={{
              elements: {
                rootBox: 'mx-auto',
                card: 'shadow-none',
              },
            }}
            redirectUrl="/dashboard"
            signUpUrl="/register"
          />
        </div>
      </div>
    </div>
  );
};

export default LoginForm;