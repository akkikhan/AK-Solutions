import { NextRequest, NextResponse } from 'next/server';
import { paymentService } from '@/lib/services/payment-service';
import { authService } from '@/lib/services/auth-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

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

    // Get user subscription from database
    try {
      await connectToDatabase();
      const user = await User.findOne({ email: payload.email });
      
      if (user) {
        const plan = paymentService.getPlan(user.plan || 'free');
        return NextResponse.json({
          success: true,
          subscription: {
            planId: user.plan || 'free',
            plan,
            status: 'active',
            credits: user.credits,
          },
        });
      }
    } catch (dbError) {
      console.log('Database not available');
    }

    // Default to free plan
    return NextResponse.json({
      success: true,
      subscription: {
        planId: 'free',
        plan: paymentService.getPlan('free'),
        status: 'active',
        credits: 100,
      },
    });
  } catch (error: any) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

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
    const { planId } = body;

    if (!planId) {
      return NextResponse.json(
        { success: false, error: 'Plan ID is required' },
        { status: 400 }
      );
    }

    const plan = paymentService.getPlan(planId);
    if (!plan) {
      return NextResponse.json(
        { success: false, error: 'Invalid plan ID' },
        { status: 400 }
      );
    }

    // For free plan, just update the user
    if (planId === 'free') {
      try {
        await connectToDatabase();
        const user = await User.findOneAndUpdate(
          { email: payload.email },
          { plan: 'free', credits: Math.max(100, 0) },
          { new: true }
        );
        
        return NextResponse.json({
          success: true,
          subscription: {
            planId: 'free',
            plan,
            status: 'active',
          },
        });
      } catch (dbError) {
        console.log('Database not available');
      }
    }

    // Create subscription for paid plans
    const subscription = await paymentService.createSubscription(payload.sub, planId);

    // Update user in database
    try {
      await connectToDatabase();
      await User.findOneAndUpdate(
        { email: payload.email },
        { 
          plan: planId,
          credits: plan.credits,
          subscriptionId: subscription.id,
        },
        { new: true }
      );
    } catch (dbError) {
      console.log('Database not available');
    }

    return NextResponse.json({
      success: true,
      subscription: {
        ...subscription,
        plan,
      },
      provider: paymentService.getDefaultProvider(),
    });
  } catch (error: any) {
    console.error('Subscription error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Subscription failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const immediate = searchParams.get('immediate') === 'true';

    // Get user's subscription
    try {
      await connectToDatabase();
      const user = await User.findOne({ email: payload.email });
      
      if (user?.subscriptionId) {
        await paymentService.cancelSubscription(user.subscriptionId, immediate);
        
        if (immediate) {
          user.plan = 'free';
          user.credits = Math.max(user.credits, 100);
          user.subscriptionId = undefined;
          await user.save();
        }
      }
    } catch (dbError) {
      console.log('Database not available');
    }

    return NextResponse.json({
      success: true,
      message: immediate ? 'Subscription cancelled' : 'Subscription will cancel at period end',
    });
  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Cancellation failed' },
      { status: 500 }
    );
  }
}








