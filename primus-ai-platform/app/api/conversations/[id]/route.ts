import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db/connect';
import { Message as MessageModel, Conversation as ConversationModel } from '@/lib/db/models';

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();
        const conversationId = params.id;
        const userId = session.user.id;

        const conversation = await ConversationModel.findById(conversationId);

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        if (conversation.userId !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const messages = await MessageModel.find({ conversationId })
            .sort({ createdAt: 1 }) // Chronological
            .lean();

        const mappedMessages = messages.map(m => ({
            id: m._id.toString(),
            role: m.role,
            content: m.content,
            timestamp: m.createdAt,
        }));

        return NextResponse.json({ messages: mappedMessages });

    } catch (error: unknown) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
