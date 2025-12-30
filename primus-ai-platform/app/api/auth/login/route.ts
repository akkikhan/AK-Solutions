
import { NextRequest, NextResponse } from 'next/server';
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

    // Connect to DB
    await connectToDatabase();

    // Special case for demo user (as requested by owner)
    if (email === 'demo@primussolutions.ai' && password === 'demo123') {
      let user = await User.findOne({ email });
      
      // Ensure demo user exists in DB
      if (!user) {
        user = await User.create({
          email: 'demo@primussolutions.ai',
          name: 'Demo User',
          credits: 5000,
          plan: 'professional',
          avatar: '/images/avatars/demo-user.png'
        });
      } else {
        // Update last login
        user.lastLogin = new Date();
        await user.save();
      }

      return NextResponse.json({
        success: true,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          credits: user.credits,
          plan: user.plan,
          avatar: user.avatar,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin
        }
      });
    }

    // Normal user login
    // In a real app, verify password hash. Here we simulate it or check simple equality if we stored plain text (don't do this in prod)
    // For this dev phase, we'll allow login if user exists and password matches 'demo123' or whatever logic you want.
    // The user said "Authentication is still using the mock system... its fine".
    // So we will stick to the mock logic: any email with password 'demo123' is valid, BUT we check/create in DB.

    if (password === 'demo123') {
      let user = await User.findOne({ email });

      if (!user) {
        // Auto-register for dev convenience if using standard password
        user = await User.create({
          email,
          name: email.split('@')[0],
          credits: 100,
          plan: 'free'
        });
      } else {
        user.lastLogin = new Date();
        await user.save();
      }

      return NextResponse.json({
        success: true,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          credits: user.credits,
          plan: user.plan,
          avatar: user.avatar,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin
        }
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid credentials' },
      { status: 401 }
    );

  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}



