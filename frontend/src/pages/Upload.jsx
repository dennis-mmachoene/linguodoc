// src/pages/Upload.jsx
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileText, X, CheckCircle } from 'lucide-react';
import Button from '../components/common/Button';
import { uploadAPI } from '../services/api';
import { validateFile, formatFileSize, FILE_TYPE_LABELS } from '../utils/constants';
import { toast } from 'react-toastify';

const Upload = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      const errors = validateFile(selectedFile);
      
      if (errors.length > 0) {
        errors.forEach(error => toast.error(error));
        return;
      }
      
      setFile(selectedFile);
      setUploadResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    multiple: false
  });

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const response = await uploadAPI.uploadFile(file, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      });

      setUploadResult(response.data);
      toast.success('File uploaded successfully!');
    } catch (error) {
      toast.error(error.message || 'Upload failed');
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setUploadResult(null);
    setUploadProgress(0);
  };

  const handleTranslate = () => {
    if (uploadResult) {
      navigate('/translate', { 
        state: { 
          fileId: uploadResult.file.id,
          fileName: uploadResult.file.originalName,
          extraction: uploadResult.extraction
        } 
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload Document</h1>
          <p className="text-gray-600 mt-2">
            Upload your PDF or Word document to start translation
          </p>
        </div>

        {/* Upload Area */}
        {!uploadResult ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            {!file ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <UploadIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {isDragActive ? 'Drop your file here' : 'Drag and drop your file here'}
                </p>
                <p className="text-sm text-gray-600 mb-4">or click to browse</p>
                <p className="text-xs text-gray-500">
                  Supported formats: PDF, DOCX (Max 10MB)
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* File Preview */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-4">
                    <div className="bg-primary-100 p-3 rounded-lg">
                      <FileText className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {FILE_TYPE_LABELS[file.type]} • {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveFile}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    disabled={uploading}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Upload Progress */}
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Uploading...</span>
                      <span className="text-gray-900 font-medium">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  loading={uploading}
                  disabled={uploading}
                  className="w-full"
                  size="lg"
                  icon={UploadIcon}
                >
                  Upload Document
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Upload Success */
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Upload Successful!
              </h2>
              <p className="text-gray-600">
                Your document has been uploaded and is ready for translation
              </p>
            </div>

            {/* File Info */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Document Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">File Name:</span>
                  <span className="text-gray-900 font-medium">
                    {uploadResult.file.originalName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Size:</span>
                  <span className="text-gray-900 font-medium">
                    {formatFileSize(uploadResult.file.size)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="text-gray-900 font-medium">
                    {FILE_TYPE_LABELS[uploadResult.file.mimeType]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Word Count:</span>
                  <span className="text-gray-900 font-medium">
                    {uploadResult.extraction.wordCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Preview</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {uploadResult.extraction.preview}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleTranslate}
                className="flex-1"
                size="lg"
              >
                Proceed to Translation
              </Button>
              <Button
                onClick={handleRemoveFile}
                variant="secondary"
                className="flex-1"
                size="lg"
              >
                Upload Another File
              </Button>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3">Important Notes</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Supported file formats: PDF and DOCX (Word documents)</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Maximum file size: 10MB</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Your documents are processed securely and privately</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Original formatting will be preserved in translations</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Upload;