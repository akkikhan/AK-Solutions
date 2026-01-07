import { NextRequest, NextResponse } from 'next/server';
import { paymentService } from '@/lib/services/payment-service';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get('stripe-signature') || '';

    // Process webhook
    await paymentService.handleWebhook(payload, signature);

    // Parse the event (in production, this would be verified by Stripe)
    let event;
    try {
      event = JSON.parse(payload);
    } catch (e) {
      console.log('Mock webhook received');
      return NextResponse.json({ received: true });
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutComplete(event.data.object);
        break;
        
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
        
      case 'invoice.paid':
        await handleInvoicePaid(event.data.object);
        break;
        
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
        
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }
}

async function handleCheckoutComplete(session: any) {
  console.log('Checkout completed:', session.id);
  
  const userId = session.metadata?.userId;
  const email = session.metadata?.email;
  
  if (!email) return;
  
  try {
    await connectToDatabase();
    const user = await User.findOne({ email });
    if (user) {
      // Update user based on what they purchased
      console.log(`User ${email} completed checkout`);
    }
  } catch (error) {
    console.error('Error handling checkout:', error);
  }
}

async function handleSubscriptionUpdate(subscription: any) {
  console.log('Subscription updated:', subscription.id);
  
  const customerId = subscription.customer;
  const status = subscription.status;
  
  try {
    await connectToDatabase();
    // Find user by customer ID and update
    console.log(`Subscription ${subscription.id} status: ${status}`);
  } catch (error) {
    console.error('Error handling subscription update:', error);
  }
}

async function handleSubscriptionDeleted(subscription: any) {
  console.log('Subscription deleted:', subscription.id);
  
  try {
    await connectToDatabase();
    // Find user and downgrade to free
    console.log(`Subscription ${subscription.id} cancelled`);
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}

async function handleInvoicePaid(invoice: any) {
  console.log('Invoice paid:', invoice.id);
  
  const customerId = invoice.customer;
  const amount = invoice.amount_paid / 100; // Convert from cents
  
  try {
    await connectToDatabase();
    // Update user credits based on invoice
    console.log(`Invoice ${invoice.id} paid: $${amount}`);
  } catch (error) {
    console.error('Error handling invoice:', error);
  }
}

async function handlePaymentFailed(invoice: any) {
  console.log('Payment failed:', invoice.id);
  
  const customerId = invoice.customer;
  
  try {
    await connectToDatabase();
    // Mark subscription as past due
    console.log(`Payment failed for invoice ${invoice.id}`);
  } catch (error) {
    console.error('Error handling failed payment:', error);
  }
}








