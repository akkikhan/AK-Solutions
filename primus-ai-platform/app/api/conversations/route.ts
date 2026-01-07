import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db/connect';
import { Conversation } from '@/lib/db/models';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const userId = session.user.id;

        // Fetch conversations for this user
        const conversations = await Conversation.find({ userId })
            .sort({ updatedAt: -1 }) // Newest first
            .limit(20) // Limit loading
            .lean(); // Faster

        // Map to frontend format
        // Returning empty messages array as detailed messages are fetched on demand
        const mapped = conversations.map(c => ({
            id: c._id.toString(),
            title: c.title,
            messages: [],
            createdAt: c.createdAt,
        }));

        return NextResponse.json({ conversations: mapped });

    } catch (error: unknown) {
        console.error('Error fetching conversations:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
