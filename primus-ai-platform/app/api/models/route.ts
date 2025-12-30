/**
 * Primus AI - Universal Model Hub API
 * GET /api/models - List all available models
 * POST /api/models/generate - Generate with any model
 */

import { NextRequest, NextResponse } from 'next/server';
import { modelHub, ModelCategory, ModelProvider } from '@/lib/services/model-hub';

// GET /api/models - List all models with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') as ModelCategory | null;
    const provider = searchParams.get('provider') as ModelProvider | null;
    const installedOnly = searchParams.get('installed') === 'true';
    
    // Refresh installed models from Ollama
    await modelHub.refreshInstalledModels();
    
    let models = modelHub.getAllModels();
    
    // Apply filters
    if (category) {
      models = models.filter(m => m.category.includes(category));
    }
    
    if (provider) {
      models = models.filter(m => m.provider === provider);
    }
    
    if (installedOnly) {
      models = models.filter(m => m.isInstalled);
    }
    
    // Get provider status
    const providerStatus = await modelHub.getAllProviderStatus();
    
    // Get recommended models for each category
    const recommendations = {
      chat: modelHub.getRecommendedModel('chat'),
      code: modelHub.getRecommendedModel('code'),
      vision: modelHub.getRecommendedModel('vision'),
      imageGen: modelHub.getRecommendedModel('image-gen'),
      embedding: modelHub.getRecommendedModel('embedding'),
    };
    
    return NextResponse.json({
      success: true,
      models,
      totalCount: models.length,
      installedCount: models.filter(m => m.isInstalled).length,
      providerStatus,
      recommendations,
    });
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}





