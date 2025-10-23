// ============================================
// src/components/dashboard/UploadCard.jsx
// ============================================
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Sparkles } from 'lucide-react';
import Button from '../common/Button';

const UploadCard = ({ onUploadClick }) => {
  const navigate = useNavigate();

  const handleUpload = () => {
    if (onUploadClick) {
      onUploadClick();
    } else {
      navigate('/upload');
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg p-8 text-white">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold mb-2">Upload New Document</h3>
          <p className="text-primary-100 text-sm">
            Translate your documents with AI-powered accuracy
          </p>
        </div>
        <div className="bg-white bg-opacity-20 p-3 rounded-lg">
          <FileText className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center space-x-3 text-sm">
          <div className="bg-white bg-opacity-20 p-1 rounded">
            <Upload className="w-4 h-4" />
          </div>
          <span>PDF & DOCX support up to 10MB</span>
        </div>
        <div className="flex items-center space-x-3 text-sm">
          <div className="bg-white bg-opacity-20 p-1 rounded">
            <Sparkles className="w-4 h-4" />
          </div>
          <span>AI-enhanced contextual translation</span>
        </div>
        <div className="flex items-center space-x-3 text-sm">
          <div className="bg-white bg-opacity-20 p-1 rounded">
            <FileText className="w-4 h-4" />
          </div>
          <span>8 South African languages supported</span>
        </div>
      </div>

      <Button
        onClick={handleUpload}
        className="w-full bg-white text-primary-700 hover:bg-gray-50 border-0"
        size="lg"
        icon={Upload}
      >
        Upload Document
      </Button>
    </div>
  );
};

export default UploadCard;