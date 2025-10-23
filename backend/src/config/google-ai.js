// src/config/google-ai.js
import { Translate } from '@google-cloud/translate/build/src/v2/index.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.GOOGLE_TRANSLATE_API_KEY) {
  throw new Error('Missing Google Translate API key. Check your .env file.');
}

if (!process.env.GEMINI_API_KEY) {
  throw new Error('Missing Gemini API key. Check your .env file.');
}

// Initialize Google Cloud Translation client
export const translateClient = new Translate({
  key: process.env.GOOGLE_TRANSLATE_API_KEY
});

// Initialize Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });

// South African language codes
export const SUPPORTED_LANGUAGES = {
  'isiZulu': 'zu',
  'isiXhosa': 'xh',
  'Afrikaans': 'af',
  'Sesotho': 'st',
  'Setswana': 'tn',
  'Sepedi': 'nso',
  'Xitsonga': 'ts',
  'siSwati': 'ss',
  'English': 'en',
  'French': 'fr',
  'Spanish': 'es',
  'Portuguese': 'pt',
  'German': 'de'
};

// Get language code from name
export function getLanguageCode(languageName) {
  return SUPPORTED_LANGUAGES[languageName] || languageName;
}

// Get language name from code
export function getLanguageName(languageCode) {
  const entry = Object.entries(SUPPORTED_LANGUAGES).find(
    ([name, code]) => code === languageCode
  );
  return entry ? entry[0] : languageCode;
}

export default {
  translateClient,
  geminiModel,
  SUPPORTED_LANGUAGES,
  getLanguageCode,
  getLanguageName
};