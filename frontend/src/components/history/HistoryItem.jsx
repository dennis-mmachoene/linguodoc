// ============================================
// src/components/history/HistoryItem.jsx
// ============================================
import React from 'react';
import { Download, Trash2, FileText, Calendar, Globe, Sparkles } from 'lucide-react';
import { formatDate, getLanguageName } from '../../utils/constants';
import Button from '../common/Button';

const HistoryItem = ({ translation, onDownload, onDelete, downloading }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start space-x-3 flex-1">
          <div className="bg-primary-100 p-2.5 rounded-lg flex-shrink-0">
            <FileText className="w-5 h-5 text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {translation.file_name}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {translation.output_format === 'application/pdf' ? 'PDF Document' : 'Word Document'}
            </p>
          </div>
        </div>
        {translation.enhanced_with_ai && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex-shrink-0 ml-2">
            <Sparkles className="w-3 h-3 mr-1" />
            AI
          </span>
        )}
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-xs text-gray-600">
          <Globe className="w-4 h-4 mr-2 text-gray-400" />
          <span>
            {getLanguageName(translation.source_language)} → {getLanguageName(translation.target_language)}
          </span>
        </div>
        <div className="flex items-center text-xs text-gray-600">
          <Calendar className="w-4 h-4 mr-2 text-gray-400" />
          <span>{formatDate(translation.created_at)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-2 pt-3 border-t border-gray-100">
        <Button
          onClick={() => onDownload(translation)}
          variant="secondary"
          size="sm"
          className="flex-1"
          icon={Download}
          loading={downloading === translation.id}
          disabled={downloading === translation.id}
        >
          Download
        </Button>
        <Button
          onClick={() => onDelete(translation.id)}
          variant="danger"
          size="sm"
          icon={Trash2}
        >
          Delete
        </Button>
      </div>
    </div>
  );
};

export default HistoryItem;