import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  console.log('Register API called');
  try {
    const body = await request.json();
    console.log('Request body parsed', body);
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    console.log('Connecting to DB...');
    await connectDB();
    console.log('DB Connected');

    const existingUser = await User.findOne({ email });
    console.log('Checked existing user', existingUser);

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    console.log('Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Password hashed');

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      credits: 100, // Sign up bonus
    });
    console.log('User created', user._id);

    return NextResponse.json(
      { message: 'User created successfully', user: { id: user._id, name: user.name, email: user.email } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Registration error details:', error);

    let errorMessage = 'An unexpected error occurred';
    let errorName = 'UnknownError';
    let validationDetails = '';

    if (error instanceof Error) {
      errorMessage = error.message;
      errorName = error.name;
    } else if (typeof error === 'object' && error !== null) {
      // Fallback for non-Error objects that might look like mongoose errors
      const errObj = error as Record<string, unknown>;
      if (errObj.message) errorMessage = String(errObj.message);
      if (errObj.name) errorName = String(errObj.name);
      if (errObj.errors) {
        validationDetails = JSON.stringify(errObj.errors, null, 2);
      }
    }

    console.log('Error Name:', errorName);
    console.log('Error Message:', errorMessage);
    if (validationDetails) console.log('Error Errors:', validationDetails);

    if (errorName === 'ValidationError') {
      // Re-cast for specific structure if needed, or parse the validationDetails string if lazy
      return NextResponse.json(
        { error: `Validation Error: ${errorMessage}` },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: `Internal server error: ${errorMessage} (Name: ${errorName})` },
      { status: 500 }
    );
  }
}
