import { NextRequest, NextResponse } from 'next/server';
import { AIFactory } from '@/lib/ai/factory';
import connectDB from '@/lib/db/connect';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Conversation, Message as MessageModel, User } from '@/lib/db/models';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const isTestMode = process.env.NODE_ENV === 'development' && request.headers.get('x-test-bypass') === 'true';

    if ((!session || !session.user) && !isTestMode) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session?.user?.id || 'test-user-id'; // Fallback for test mode

    const body = await request.json();
    const { model, messages, options } = body;

    const factory = AIFactory.getInstance();
    const provider = factory.getProvider('ollama');

    if (!provider) {
      return NextResponse.json(
        { error: 'Ollama provider not available' },
        { status: 503 }
      );
    }

    // Connect to DB
    await connectDB();

    // Verify user credits
    let user;
    if (userId === 'test-user-id') {
      user = { credits: 999 };
    } else {
      user = await User.findById(userId);
    }

    if (!user || user.credits < 1) {
      return NextResponse.json(
        { error: 'Insufficient credits' },
        { status: 402 }
      );
    }

    // 1. Find or Create Conversation
    let conversationId = body.conversationId;

    if (!conversationId) {
      const newConv = await Conversation.create({
        userId: userId,
        title: messages[0]?.content.slice(0, 50) || 'New Conversation',
        toolId: 'text-generator',
      });
      conversationId = newConv._id;
    } else {
      // Verify ownership
      const existingConv = await Conversation.findById(conversationId);
      if (!existingConv || existingConv.userId !== userId) {
        // If not found or not owned, create new one to avoid security issue
        // Or return error. Let's return error for now.
        return NextResponse.json({ error: 'Conversation not found or access denied' }, { status: 404 });
      }
    }

    // 2. Save User Message
    const userMsgContent = messages[messages.length - 1].content;
    await MessageModel.create({
      conversationId,
      role: 'user',
      content: userMsgContent,
      modelName: model, // The requested model
    });

    const response = await provider.chat({
      model: model,
      messages: messages,
      temperature: options?.temperature,
    });

    // 3. Save Assistant Message
    await MessageModel.create({
      conversationId,
      role: 'assistant',
      content: response.content,
      modelName: response.model, // The actual model used
      tokens: response.usage?.totalTokens,
    });

    // Deduct credit
    if (userId !== 'test-user-id') {
      await User.findByIdAndUpdate(userId, { $inc: { credits: -1 } });
    }

    return NextResponse.json({
      model: response.model,
      // Return conversationId so frontend can continue this session if it wants to update logic later
      conversationId: conversationId,
      message: {
        role: response.role,
        content: response.content
      },
    });

  } catch (error: unknown) {
    console.error('Error in Ollama chat route:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}







