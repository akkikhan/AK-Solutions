import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db/connect';
import Agent, { IAgent } from '@/lib/models/Agent';

// GET - List user's agents
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const agents = await Agent.find({ userId: session.user.id }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, agents });
  } catch (error: unknown) {
    console.error('Error listing agents:', error);
    return NextResponse.json({ success: false, error: 'Failed to list agents' }, { status: 500 });
  }
}

// POST - Create or Update an agent
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, name, description, model, systemPrompt, tools, temperature, maxTokens } = body;
    const modelName = model;

    if (!name || !modelName) {
      return NextResponse.json({ error: 'Name and model are required' }, { status: 400 });
    }

    await connectDB();

    let agent;

    if (id) {
      // Update existing
      agent = await Agent.findOneAndUpdate(
        { _id: id, userId: session.user.id },
        {
          name,
          description,
          modelName,
          systemPrompt,
          tools,
          temperature,
          maxTokens,
        },
        { new: true }
      );

      if (!agent) {
        return NextResponse.json({ error: 'Agent not found or access denied' }, { status: 404 });
      }
    } else {
      // Create new
      agent = await Agent.create({
        userId: session.user.id,
        name,
        description,
        modelName,
        systemPrompt,
        tools,
        temperature,
        maxTokens,
      });
    }

    return NextResponse.json({ success: true, agent });
  } catch (error: unknown) {
    console.error('Error saving agent:', error);
    return NextResponse.json({ success: false, error: 'Failed to save agent' }, { status: 500 });
  }
}
