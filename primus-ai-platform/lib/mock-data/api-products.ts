// Primus Solutions - Mock API Products Data

import { APIProduct } from '../types';

export const mockAPIProducts: APIProduct[] = [
  {
    id: 'api-chat',
    name: 'Chat Completions API',
    description: 'Access our powerful language models for chat-based applications. Generate human-like responses, answer questions, and assist with various tasks.',
    endpoint: '/v1/chat/completions',
    method: 'POST',
    category: 'Language',
    pricing: {
      perThousandTokens: 0.002,
    },
    documentation: '/docs/api/chat-completions',
    isAvailable: true,
  },
  {
    id: 'api-image-gen',
    name: 'Image Generation API',
    description: 'Generate images from text descriptions using our state-of-the-art diffusion models. Create artwork, illustrations, and photorealistic images.',
    endpoint: '/v1/images/generations',
    method: 'POST',
    category: 'Image',
    pricing: {
      perRequest: 0.04,
    },
    documentation: '/docs/api/image-generation',
    isAvailable: true,
  },
  {
    id: 'api-tts',
    name: 'Text-to-Speech API',
    description: 'Convert text to natural-sounding speech in multiple languages and voices. Perfect for creating audio content and accessibility features.',
    endpoint: '/v1/audio/speech',
    method: 'POST',
    category: 'Audio',
    pricing: {
      perThousandTokens: 0.015,
    },
    documentation: '/docs/api/text-to-speech',
    isAvailable: true,
  },
  {
    id: 'api-stt',
    name: 'Speech-to-Text API',
    description: 'Transcribe audio to text with high accuracy. Supports multiple languages and audio formats with speaker diarization.',
    endpoint: '/v1/audio/transcriptions',
    method: 'POST',
    category: 'Audio',
    pricing: {
      perRequest: 0.006,
    },
    documentation: '/docs/api/speech-to-text',
    isAvailable: true,
  },
  {
    id: 'api-embedding',
    name: 'Embeddings API',
    description: 'Create vector embeddings for text, useful for search, clustering, recommendations, and similarity analysis.',
    endpoint: '/v1/embeddings',
    method: 'POST',
    category: 'Language',
    pricing: {
      perThousandTokens: 0.0001,
    },
    documentation: '/docs/api/embeddings',
    isAvailable: true,
  },
  {
    id: 'api-moderation',
    name: 'Content Moderation API',
    description: 'Analyze text for potentially harmful content. Identify hate speech, self-harm, sexual content, and violence.',
    endpoint: '/v1/moderations',
    method: 'POST',
    category: 'Safety',
    pricing: {
      perRequest: 0.001,
    },
    documentation: '/docs/api/moderation',
    isAvailable: true,
  },
  {
    id: 'api-vision',
    name: 'Vision API',
    description: 'Analyze and understand images. Extract text, identify objects, describe scenes, and answer questions about visual content.',
    endpoint: '/v1/vision/analyze',
    method: 'POST',
    category: 'Vision',
    pricing: {
      perRequest: 0.01,
    },
    documentation: '/docs/api/vision',
    isAvailable: true,
  },
  {
    id: 'api-code',
    name: 'Code Generation API',
    description: 'Generate, analyze, and refactor code in multiple programming languages. Ideal for developer tools and automation.',
    endpoint: '/v1/code/completions',
    method: 'POST',
    category: 'Language',
    pricing: {
      perThousandTokens: 0.003,
    },
    documentation: '/docs/api/code-generation',
    isAvailable: true,
  },
  {
    id: 'api-translate',
    name: 'Translation API',
    description: 'Translate text between 100+ languages while preserving context, tone, and formatting.',
    endpoint: '/v1/translations',
    method: 'POST',
    category: 'Language',
    pricing: {
      perThousandTokens: 0.002,
    },
    documentation: '/docs/api/translation',
    isAvailable: true,
  },
  {
    id: 'api-summarize',
    name: 'Summarization API',
    description: 'Generate concise summaries of long documents, articles, and conversations while retaining key information.',
    endpoint: '/v1/summarize',
    method: 'POST',
    category: 'Language',
    pricing: {
      perThousandTokens: 0.001,
    },
    documentation: '/docs/api/summarization',
    isAvailable: true,
  },
];

export const apiCategories = [
  'All',
  'Language',
  'Image',
  'Audio',
  'Vision',
  'Safety',
];

export const getAPIsByCategory = (category: string): APIProduct[] => {
  if (category === 'All') return mockAPIProducts;
  return mockAPIProducts.filter(api => api.category === category);
};


