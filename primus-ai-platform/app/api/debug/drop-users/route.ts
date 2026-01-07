import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import mongoose from 'mongoose';

export async function POST() {
    try {
        await connectDB();
        if (mongoose.connection.db) {
            await mongoose.connection.db.dropCollection('users');
            return NextResponse.json({ message: 'Users collection dropped' });
        }
        return NextResponse.json({ message: 'DB not connected' }, { status: 500 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
