import dotenv from 'dotenv';
import { AppConfig } from '../types/config';

dotenv.config();

export function loadConfig(): AppConfig {
  const intercomAccessToken = process.env.INTERCOM_ACCESS_TOKEN;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!intercomAccessToken) {
    throw new Error('INTERCOM_ACCESS_TOKEN is not set in environment variables');
  }

  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }

  return {
    intercom: {
      accessToken: intercomAccessToken,
      appId: process.env.INTERCOM_APP_ID,
    },
    gemini: {
      apiKey: geminiApiKey,
      model: process.env.GEMINI_MODEL || 'gemini-2.5-pro',
    },
  };
}

export function validateConfig(config: AppConfig): void {
  if (!config.intercom.accessToken) {
    throw new Error('Intercom access token is required');
  }

  if (!config.gemini.apiKey) {
    throw new Error('Gemini API key is required');
  }
}
