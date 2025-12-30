import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const provider = request.cookies.get('auth-provider')?.value as 'azure-ad' | 'google' | 'mock' | undefined;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Validate token
    const payload = await authService.validateToken(token, provider);
    
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Try to get user from database
    try {
      await connectToDatabase();
      const dbUser = await User.findOne({ email: payload.email });
      
      if (dbUser) {
        return NextResponse.json({
          success: true,
          user: {
            id: dbUser._id.toString(),
            email: dbUser.email,
            name: dbUser.name,
            credits: dbUser.credits,
            plan: dbUser.plan,
            avatar: dbUser.avatar,
            createdAt: dbUser.createdAt,
            lastLogin: dbUser.lastLogin,
          },
          provider: provider || 'mock',
        });
      }
    } catch (dbError) {
      console.log('Database not available, using token data');
    }

    // Fallback to token data
    return NextResponse.json({
      success: true,
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        credits: 100,
        plan: 'free',
        createdAt: new Date(),
        lastLogin: new Date(),
      },
      provider: provider || 'mock',
    });
  } catch (error) {
    console.error('Error fetching current user:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
