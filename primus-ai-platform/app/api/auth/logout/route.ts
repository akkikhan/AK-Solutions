import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth-service';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as 'azure-ad' | 'google' | 'mock' | undefined;

    // If we have a token, try to logout properly
    if (token) {
      const payload = await authService.validateToken(token, provider);
      if (payload) {
        await authService.logout(payload.sub, provider);
      }
    }

    // Clear cookies
    const response = NextResponse.json({ success: true });
    
    response.cookies.delete('auth-token');
    response.cookies.delete('refresh-token');
    response.cookies.delete('auth-provider');

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    
    // Still clear cookies even on error
    const response = NextResponse.json({ success: true });
    response.cookies.delete('auth-token');
    response.cookies.delete('refresh-token');
    response.cookies.delete('auth-provider');
    
    return response;
  }
}

export async function GET(request: NextRequest) {
  // Support GET for simple logout links
  return POST(request);
}








