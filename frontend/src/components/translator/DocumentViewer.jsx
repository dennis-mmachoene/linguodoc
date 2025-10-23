// src/components/translator/DocumentViewer.jsx
import React, { useState } from 'react';
import { FileText, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

const DocumentViewer = ({ content, fileName, type = 'preview' }) => {
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 10, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 10, 50));
  };

  const toggleFullscreen = () => {
    setFullscreen(!fullscreen);
  };

  if (!content) {
    return (
      <div className="bg-gray-50 rounded-lg p-12 text-center">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">No content to display</p>
      </div>
    );
  }

  return (
    <div className={`${fullscreen ? 'fixed inset-0 z-50 bg-white' : 'relative'}`}>
      {/* Toolbar */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700 truncate">
            {fileName || 'Document Preview'}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Zoom Out"
            disabled={zoom <= 50}
          >
            <ZoomOut className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-xs text-gray-600 w-12 text-center">{zoom}%</span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Zoom In"
            disabled={zoom >= 200}
          >
            <ZoomIn className="w-4 h-4 text-gray-600" />
          </button>
          <div className="h-4 w-px bg-gray-300 mx-1"></div>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            <Maximize2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div 
        className={`bg-white overflow-auto ${fullscreen ? 'h-screen' : 'max-h-96'}`}
        style={{ fontSize: `${zoom}%` }}
      >
        <div className="p-6">
          {type === 'preview' && typeof content === 'string' ? (
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-700">
                {content}
              </pre>
            </div>
          ) : (
            <div className="space-y-4">
              {content.pages ? (
                // PDF content with pages
                content.pages.map((page, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="text-xs text-gray-500 mb-2">Page {page.pageNumber}</div>
                    {page.paragraphs?.map((para, pIndex) => (
                      <p key={pIndex} className="text-sm text-gray-700 mb-3 leading-relaxed">
                        {para.text}
                      </p>
                    ))}
                  </div>
                ))
              ) : content.paragraphs ? (
                // DOCX content with paragraphs
                content.paragraphs.map((para, index) => (
                  <div key={index}>
                    {para.type === 'heading' ? (
                      <h3 className={`font-bold text-gray-900 mb-2 ${
                        para.level === 1 ? 'text-xl' : para.level === 2 ? 'text-lg' : 'text-base'
                      }`}>
                        {para.text}
                      </h3>
                    ) : (
                      <p className="text-sm text-gray-700 mb-3 leading-relaxed">
                        {para.text}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-700 leading-relaxed">
                  {content.fullText || content}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;