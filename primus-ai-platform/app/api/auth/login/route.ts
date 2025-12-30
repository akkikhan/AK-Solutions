import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Use auth service for login
    const result = await authService.login(email, password);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Try to sync with database
    try {
      await connectToDatabase();
      
      let dbUser = await User.findOne({ email });
      
      if (!dbUser) {
        // Create user in database
        dbUser = await User.create({
          email,
          name: result.user?.name || email.split('@')[0],
          credits: result.user?.credits || 100,
          plan: result.user?.plan || 'free',
          avatar: result.user?.avatar,
          lastLogin: new Date(),
        });
      } else {
        // Update last login
        dbUser.lastLogin = new Date();
        await dbUser.save();
      }

      // Use database user data
      const response = NextResponse.json({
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
        token: result.token,
        provider: result.provider,
      });

      // Set auth cookies
      if (result.token) {
        response.cookies.set('auth-token', result.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24,
          path: '/',
        });
        response.cookies.set('auth-provider', result.provider, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7,
          path: '/',
        });
      }

      return response;
    } catch (dbError) {
      console.log('Database not available, using mock data');
      
      // Return mock user data
      const response = NextResponse.json({
        success: true,
        user: result.user,
        token: result.token,
        provider: result.provider,
      });

      if (result.token) {
        response.cookies.set('auth-token', result.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24,
          path: '/',
        });
        response.cookies.set('auth-provider', result.provider, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7,
          path: '/',
        });
      }

      return response;
    }
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
