import { NextRequest, NextResponse } from 'next/server';
import { paymentService, getCreditPackages } from '@/lib/services/payment-service';
import { authService } from '@/lib/services/auth-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function GET() {
  try {
    const packages = getCreditPackages();
    return NextResponse.json({
      success: true,
      packages,
      provider: paymentService.getDefaultProvider(),
    });
  } catch (error: any) {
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
    const { packageId } = body;

    if (!packageId) {
      return NextResponse.json(
        { success: false, error: 'Package ID is required' },
        { status: 400 }
      );
    }

    const pkg = paymentService.getCreditPackage(packageId);
    if (!pkg) {
      return NextResponse.json(
        { success: false, error: 'Invalid package ID' },
        { status: 400 }
      );
    }

    const result = await paymentService.purchaseCredits(payload.sub, packageId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Update user credits in database
    const totalCredits = pkg.credits + (pkg.bonus || 0);
    
    try {
      await connectToDatabase();
      const user = await User.findOne({ email: payload.email });
      if (user) {
        user.credits += totalCredits;
        await user.save();
      }
    } catch (dbError) {
      console.log('Database not available, credits not persisted');
    }

    return NextResponse.json({
      success: true,
      paymentId: result.paymentId,
      creditsAdded: totalCredits,
      package: pkg,
      provider: paymentService.getDefaultProvider(),
    });
  } catch (error: any) {
    console.error('Credit purchase error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Purchase failed' },
      { status: 500 }
    );
  }
}








