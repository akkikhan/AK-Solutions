import { NextRequest, NextResponse } from 'next/server';
import { apiKeyService, API_SCOPES } from '@/lib/services/api-key-service';
import { authService } from '@/lib/services/auth-service';
import { logAudit } from '@/lib/services/enterprise-service';

// Get user's API keys
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as any;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const payload = await authService.validateToken(token, provider);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const keys = await apiKeyService.listKeys(payload.sub);
    
    // Don't expose full key info
    const safeKeys = keys.map(key => ({
      id: key.id,
      name: key.name,
      keyPrefix: key.keyPrefix,
      scopes: key.scopes,
      expiresAt: key.expiresAt,
      lastUsedAt: key.lastUsedAt,
      usageCount: key.usageCount,
      createdAt: key.createdAt,
      status: key.status,
    }));

    return NextResponse.json({
      success: true,
      keys: safeKeys,
      availableScopes: API_SCOPES,
    });
  } catch (error: any) {
    console.error('Error fetching API keys:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Create a new API key
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as any;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const payload = await authService.validateToken(token, provider);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, scopes, expiresIn, teamId } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Key name is required' },
        { status: 400 }
      );
    }

    const { apiKey, rawKey } = await apiKeyService.createKey({
      userId: payload.sub,
      teamId,
      name,
      scopes,
      expiresIn,
    });

    await logAudit({
      userId: payload.sub,
      userEmail: payload.email,
      action: 'api_key.created',
      resource: 'api_key',
      resourceId: apiKey.id,
      details: { name, scopes },
    });

    return NextResponse.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        keyPrefix: apiKey.keyPrefix,
        scopes: apiKey.scopes,
        expiresAt: apiKey.expiresAt,
        createdAt: apiKey.createdAt,
      },
      // Only return raw key once!
      rawKey,
      warning: 'Save this key now. You will not be able to see it again.',
    });
  } catch (error: any) {
    console.error('Error creating API key:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Delete an API key
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const keyId = searchParams.get('id');

    if (!keyId) {
      return NextResponse.json(
        { success: false, error: 'Key ID is required' },
        { status: 400 }
      );
    }

    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as any;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const payload = await authService.validateToken(token, provider);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const success = await apiKeyService.deleteKey(keyId, payload.sub);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'API key not found or access denied' },
        { status: 404 }
      );
    }

    await logAudit({
      userId: payload.sub,
      userEmail: payload.email,
      action: 'api_key.deleted',
      resource: 'api_key',
      resourceId: keyId,
    });

    return NextResponse.json({
      success: true,
      message: 'API key deleted',
    });
  } catch (error: any) {
    console.error('Error deleting API key:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








