// src/components/translator/LanguageSelector.jsx
import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../utils/constants';

const LanguageSelector = ({ 
  value, 
  onChange, 
  label = 'Select Language',
  placeholder = 'Choose a language...',
  disabled = false,
  error = null,
  showFlag = true
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Globe className="w-5 h-5 text-gray-400" />
        </div>
        
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`
            w-full pl-10 pr-10 py-3 
            border rounded-lg 
            appearance-none
            bg-white
            text-gray-900
            focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            disabled:bg-gray-100 disabled:cursor-not-allowed
            transition-colors
            ${error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}
          `}
        >
          <option value="">{placeholder}</option>
          
          {/* South African Languages Group */}
          <optgroup label="South African Languages">
            {SUPPORTED_LANGUAGES.filter(lang => lang.flag === '🇿🇦').map((lang) => (
              <option key={lang.code} value={lang.code}>
                {showFlag ? `${lang.flag} ${lang.name}` : lang.name}
              </option>
            ))}
          </optgroup>
          
          {/* International Languages Group */}
          <optgroup label="International Languages">
            {SUPPORTED_LANGUAGES.filter(lang => lang.flag !== '🇿🇦').map((lang) => (
              <option key={lang.code} value={lang.code}>
                {showFlag ? `${lang.flag} ${lang.name}` : lang.name}
              </option>
            ))}
          </optgroup>
        </select>
        
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      
      {value && !error && (
        <p className="mt-1 text-xs text-gray-500">
          Selected: {SUPPORTED_LANGUAGES.find(l => l.code === value)?.name}
        </p>
      )}
      
      {!value && !error && (
        <p className="mt-1 text-xs text-gray-500">
          Choose from {SUPPORTED_LANGUAGES.length} supported languages
        </p>
      )}
    </div>
  );
};

export default LanguageSelector;