import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth-service';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (error) {
      console.error('Azure AD OAuth error:', error, errorDescription);
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(errorDescription || error)}`, request.url)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL('/login?error=No authorization code received', request.url)
      );
    }

    const result = await authService.exchangeCode(code, 'azure-ad');

    if (!result.success || !result.user) {
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(result.error || 'Authentication failed')}`, request.url)
      );
    }

    // Create response with redirect
    const response = NextResponse.redirect(new URL('/dashboard', request.url));

    // Set auth cookies
    response.cookies.set('auth-token', result.token || '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    if (result.refreshToken) {
      response.cookies.set('refresh-token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
    }

    response.cookies.set('auth-provider', 'azure-ad', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Azure AD callback error:', error);
    return NextResponse.redirect(
      new URL('/login?error=Internal server error', request.url)
    );
  }
}








