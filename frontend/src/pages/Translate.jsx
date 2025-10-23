// src/pages/Translate.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Languages, Download, Sparkles, FileText } from 'lucide-react';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import { translationAPI } from '../services/api';
import { SUPPORTED_LANGUAGES, OUTPUT_FORMATS, getLanguageName } from '../utils/constants';
import { toast } from 'react-toastify';

const Translate = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { fileId, fileName, extraction } = location.state || {};

  const [targetLanguage, setTargetLanguage] = useState('');
  const [outputFormat, setOutputFormat] = useState('application/pdf');
  const [enhanceWithAI, setEnhanceWithAI] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!fileId) {
      toast.error('No file selected');
      navigate('/upload');
    }
  }, [fileId, navigate]);

  const handleTranslate = async () => {
    if (!targetLanguage) {
      toast.error('Please select a target language');
      return;
    }

    try {
      setTranslating(true);
      setProgress(0);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 1000);

      const response = await translationAPI.translateDocument({
        fileId,
        targetLanguage,
        outputFormat,
        enhanceWithAI
      });

      clearInterval(progressInterval);
      setProgress(100);
      
      setTranslationResult(response.data.translation);
      toast.success('Translation completed successfully!');
    } catch (error) {
      toast.error(error.message || 'Translation failed');
      console.error('Translation error:', error);
    } finally {
      setTranslating(false);
    }
  };

  const handleDownload = async () => {
    if (!translationResult) return;

    try {
      window.open(translationResult.translatedUrl, '_blank');
      toast.success('Download started!');
    } catch (error) {
      toast.error('Download failed');
      console.error('Download error:', error);
    }
  };

  const handleNewTranslation = () => {
    setTranslationResult(null);
    setTargetLanguage('');
    setProgress(0);
  };

  if (!fileId) {
    return <Loading message="Redirecting..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Translate Document</h1>
          <p className="text-gray-600 mt-2">
            Configure translation settings for: <span className="font-medium">{fileName}</span>
          </p>
        </div>

        {!translationResult ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Document Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-primary-600" />
                Document Preview
              </h2>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">File Name:</span>
                    <span className="text-gray-900 font-medium">{fileName}</span>
                  </div>
                  {extraction && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="text-gray-900 font-medium">
                          {extraction.type.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          {extraction.type === 'pdf' ? 'Pages:' : 'Paragraphs:'}
                        </span>
                        <span className="text-gray-900 font-medium">
                          {extraction.pageCount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Word Count:</span>
                        <span className="text-gray-900 font-medium">
                          {extraction.wordCount}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {extraction && (
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {extraction.preview}
                  </p>
                </div>
              )}
            </div>

            {/* Translation Settings */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Languages className="w-5 h-5 mr-2 text-primary-600" />
                Translation Settings
              </h2>

              {translating ? (
                <div className="space-y-6">
                  <div className="text-center py-8">
                    <div className="relative w-24 h-24 mx-auto mb-6">
                      <div className="absolute inset-0 border-4 border-primary-200 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-lg font-medium text-gray-900 mb-2">
                      Translating your document...
                    </p>
                    <p className="text-sm text-gray-600 mb-4">
                      {enhanceWithAI && 'Enhancing with AI for better context and accuracy'}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progress</span>
                        <span className="text-gray-900 font-medium">{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Target Language */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Language *
                    </label>
                    <select
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    >
                      <option value="">Select a language</option>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Output Format */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Output Format
                    </label>
                    <select
                      value={outputFormat}
                      onChange={(e) => setOutputFormat(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    >
                      {OUTPUT_FORMATS.map((format) => (
                        <option key={format.value} value={format.value}>
                          {format.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* AI Enhancement */}
                  <div className="bg-primary-50 rounded-lg p-4 border border-primary-200">
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        id="enhanceWithAI"
                        checked={enhanceWithAI}
                        onChange={(e) => setEnhanceWithAI(e.target.checked)}
                        className="mt-1 w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="flex-1">
                        <label
                          htmlFor="enhanceWithAI"
                          className="flex items-center text-sm font-medium text-gray-900 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 mr-1 text-primary-600" />
                          Enhance with Gemini AI
                        </label>
                        <p className="text-xs text-gray-600 mt-1">
                          Use Google Gemini AI to improve translation accuracy and maintain context
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Translate Button */}
                  <Button
                    onClick={handleTranslate}
                    className="w-full"
                    size="lg"
                    icon={Languages}
                    disabled={!targetLanguage}
                  >
                    Start Translation
                  </Button>

                  {/* Info */}
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-xs text-blue-800">
                      <strong>Note:</strong> Translation may take a few minutes depending on document size.
                      AI enhancement provides more accurate contextual translations.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Translation Complete */
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
              <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Languages className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Translation Complete!
              </h2>
              <p className="text-gray-600">
                Your document has been successfully translated to{' '}
                <span className="font-medium">{getLanguageName(targetLanguage)}</span>
              </p>
            </div>

            {/* Translation Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Translation Details</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Original File:</span>
                  <p className="text-gray-900 font-medium">{translationResult.originalFile}</p>
                </div>
                <div>
                  <span className="text-gray-600">Target Language:</span>
                  <p className="text-gray-900 font-medium">
                    {getLanguageName(translationResult.targetLanguage)}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Output Format:</span>
                  <p className="text-gray-900 font-medium">
                    {OUTPUT_FORMATS.find(f => f.value === translationResult.outputFormat)?.label}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">AI Enhanced:</span>
                  <p className="text-gray-900 font-medium">
                    {translationResult.enhancedWithAI ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
            </div>

            {/* Preview */}
            {translationResult.preview && (
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Preview</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {translationResult.preview}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleDownload}
                className="flex-1"
                size="lg"
                icon={Download}
              >
                Download Translation
              </Button>
              <Button
                onClick={handleNewTranslation}
                variant="secondary"
                className="flex-1"
                size="lg"
              >
                Translate Again
              </Button>
              <Button
                onClick={() => navigate('/history')}
                variant="ghost"
                className="flex-1"
                size="lg"
              >
                View History
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Translate;