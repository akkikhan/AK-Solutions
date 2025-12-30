import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  try {
    // Get user ID from header or cookie (in mock mode, we'll use a simple approach)
    // In production with Azure AD, this would validate the JWT token
    const authHeader = request.headers.get('authorization');
    const userIdFromCookie = request.cookies.get('userId')?.value;
    
    // For mock auth, try to get user from the stored session
    // This is a simplified approach - in production, we'd validate JWT tokens
    
    if (!authHeader && !userIdFromCookie) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    await connectToDatabase();
    
    // Try to find user by ID if available
    let user = null;
    if (userIdFromCookie) {
      user = await User.findById(userIdFromCookie);
    }
    
    // If no user found, return unauthorized
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 401 }
      );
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
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

