import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService } from '@/lib/services/enterprise-service';
import { authService } from '@/lib/services/auth-service';

// Get team usage statistics
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const { teamId } = await params;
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

    const team = await enterpriseService.getTeam(teamId);
    if (!team) {
      return NextResponse.json(
        { success: false, error: 'Team not found' },
        { status: 404 }
      );
    }

    // Check if user is a member
    const isMember = team.members?.some((m: any) => m.userId === payload.sub);
    if (!isMember && team.ownerId !== payload.sub) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }

    const usage = await enterpriseService.getTeamUsageStats(teamId);

    return NextResponse.json({
      success: true,
      usage,
    });
  } catch (error: any) {
    console.error('Error fetching usage stats:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








