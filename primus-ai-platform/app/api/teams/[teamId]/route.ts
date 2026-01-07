import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService, logAudit } from '@/lib/services/enterprise-service';
import { authService } from '@/lib/services/auth-service';

// Get team details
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

    return NextResponse.json({
      success: true,
      team,
    });
  } catch (error: any) {
    console.error('Error fetching team:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Update team
export async function PATCH(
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

    // Check if user is owner or admin
    const member = team.members?.find((m: any) => m.userId === payload.sub);
    const isAuthorized = team.ownerId === payload.sub || member?.role === 'admin';
    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to update team' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, settings, metadata } = body;

    const updates: any = {};
    if (name) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (settings) updates.settings = { ...team.settings, ...settings };
    if (metadata) updates.metadata = { ...team.metadata, ...metadata };

    const updatedTeam = await enterpriseService.updateTeam(teamId, updates);

    await logAudit({
      teamId,
      userId: payload.sub,
      userEmail: payload.email,
      action: 'team.updated',
      resource: 'team',
      resourceId: teamId,
      details: updates,
    });

    return NextResponse.json({
      success: true,
      team: updatedTeam,
    });
  } catch (error: any) {
    console.error('Error updating team:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Delete team
export async function DELETE(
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

    // Only owner can delete team
    if (team.ownerId !== payload.sub) {
      return NextResponse.json(
        { success: false, error: 'Only team owner can delete the team' },
        { status: 403 }
      );
    }

    await enterpriseService.deleteTeam(teamId);

    await logAudit({
      userId: payload.sub,
      userEmail: payload.email,
      action: 'team.deleted',
      resource: 'team',
      resourceId: teamId,
      details: { name: team.name },
    });

    return NextResponse.json({
      success: true,
      message: 'Team deleted',
    });
  } catch (error: any) {
    console.error('Error deleting team:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








