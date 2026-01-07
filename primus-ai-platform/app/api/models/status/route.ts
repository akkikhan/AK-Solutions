/**
 * Primus AI - Provider Status API
 * GET /api/models/status - Check all AI provider health
 */

import { NextRequest, NextResponse } from 'next/server';
import { modelHub } from '@/lib/services/model-hub';

export async function GET(request: NextRequest) {
  try {
    const providerStatus = await modelHub.getAllProviderStatus();
    
    // Get counts
    await modelHub.refreshInstalledModels();
    const allModels = modelHub.getAllModels();
    const installedModels = modelHub.getInstalledModels();
    
    // Group by category
    const byCategory = {
      chat: modelHub.getChatModels().length,
      code: modelHub.getCodeModels().length,
      vision: modelHub.getVisionModels().length,
      imageGen: modelHub.getImageModels().length,
    };
    
    // Get recommendations
    const recommendations = {
      chat: modelHub.getRecommendedModel('chat')?.displayName || 'None',
      code: modelHub.getRecommendedModel('code')?.displayName || 'None',
      vision: modelHub.getRecommendedModel('vision')?.displayName || 'None',
    };
    
    return NextResponse.json({
      success: true,
      status: 'healthy',
      providers: providerStatus,
      counts: {
        total: allModels.length,
        installed: installedModels.length,
        byCategory,
      },
      recommendations,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error checking status:', error);
    return NextResponse.json(
      { 
        success: false, 
        status: 'error',
        error: 'Failed to check provider status',
      },
      { status: 500 }
    );
  }
}












