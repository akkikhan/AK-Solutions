import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService, logAudit } from '@/lib/services/enterprise-service';
import { authService } from '@/lib/services/auth-service';

// Get user's teams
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

    const teams = await enterpriseService.getUserTeams(payload.sub);

    return NextResponse.json({
      success: true,
      teams,
    });
  } catch (error: any) {
    console.error('Error fetching teams:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Create a new team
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
    const { name, plan } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Team name is required' },
        { status: 400 }
      );
    }

    const team = await enterpriseService.createTeam({
      name,
      ownerId: payload.sub,
      ownerEmail: payload.email,
      ownerName: payload.name,
      plan,
    });

    // Log the action
    await logAudit({
      teamId: team.id || team._id?.toString(),
      userId: payload.sub,
      userEmail: payload.email,
      action: 'team.created',
      resource: 'team',
      resourceId: team.id || team._id?.toString(),
      details: { name, plan },
    });

    return NextResponse.json({
      success: true,
      team,
    });
  } catch (error: any) {
    console.error('Error creating team:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








