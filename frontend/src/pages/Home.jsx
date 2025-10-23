// src/pages/Home.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { FileText, Globe, Sparkles, Upload, ArrowRight, CheckCircle } from 'lucide-react';
import Button from '../components/common/Button';

const Home = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();

  const features = [
    {
      icon: Upload,
      title: 'Easy Upload',
      description: 'Simply drag and drop your PDF or Word documents to get started'
    },
    {
      icon: Globe,
      title: 'South African Languages',
      description: 'Support for isiZulu, isiXhosa, Afrikaans, Sesotho, and more'
    },
    {
      icon: Sparkles,
      title: 'AI-Enhanced',
      description: 'Google Gemini AI ensures contextually accurate translations'
    },
    {
      icon: FileText,
      title: 'Format Preservation',
      description: 'Maintain document layout and structure in translated files'
    }
  ];

  const benefits = [
    'Preserve original document formatting',
    'Context-aware translations',
    'Support for multiple file formats',
    'Secure and private processing',
    'Download in PDF or DOCX',
    'Translation history tracking'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center space-x-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">AI-Powered Translation</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Context-Aware
            <span className="block text-primary-600 mt-2">Document Translation</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Professional document translation powered by Google Gemini AI. 
            Translate PDFs and Word documents while preserving layout and context.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate(isSignedIn ? '/dashboard' : '/register')}
              icon={isSignedIn ? FileText : ArrowRight}
            >
              {isSignedIn ? 'Go to Dashboard' : 'Get Started Free'}
            </Button>
            
            {!isSignedIn && (
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate('/login')}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Powerful Features
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-primary-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Why Choose LinguoDoc?
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Ready to get started?
              </h3>
              <p className="text-gray-600 mb-6">
                Join professionals who trust LinguoDoc for accurate, context-aware document translations.
              </p>
              <Button
                onClick={() => navigate(isSignedIn ? '/upload' : '/register')}
                className="w-full"
                icon={Upload}
              >
                {isSignedIn ? 'Upload Document' : 'Start Translating'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 LinguoDoc. Powered by Google Gemini AI.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;