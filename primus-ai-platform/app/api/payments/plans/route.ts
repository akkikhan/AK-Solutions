import { NextResponse } from 'next/server';
import { getPricingPlans, paymentService } from '@/lib/services/payment-service';

export async function GET() {
  try {
    const plans = getPricingPlans();
    
    return NextResponse.json({
      success: true,
      plans,
      provider: paymentService.getDefaultProvider(),
      isConfigured: paymentService.isConfigured(),
    });
  } catch (error: any) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








