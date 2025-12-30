import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if user exists in database
    try {
      await connectToDatabase();
      
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return NextResponse.json(
          { success: false, error: 'User already exists' },
          { status: 409 }
        );
      }
    } catch (dbError) {
      console.log('Database not available for user check');
    }

    // Register with auth service
    const result = await authService.register(email, password, name);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Registration failed' },
        { status: 400 }
      );
    }

    // Create user in database
    try {
      await connectToDatabase();
      
      const newUser = await User.create({
        email,
        name,
        credits: 100, // New users get 100 free credits
        plan: 'free',
        lastLogin: new Date(),
      });

      const response = NextResponse.json({
        success: true,
        user: {
          id: newUser._id.toString(),
          email: newUser.email,
          name: newUser.name,
          credits: newUser.credits,
          plan: newUser.plan,
          avatar: newUser.avatar,
          createdAt: newUser.createdAt,
          lastLogin: newUser.lastLogin,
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
      console.log('Database not available, using mock registration');
      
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
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
