import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService, logAudit } from '@/lib/services/enterprise-service';
import { authService } from '@/lib/services/auth-service';

// Get team members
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
      members: team.members,
    });
  } catch (error: any) {
    console.error('Error fetching members:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Invite a new member
export async function POST(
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

    // Check if user can invite
    const member = team.members?.find((m: any) => m.userId === payload.sub);
    const canInvite = 
      team.ownerId === payload.sub || 
      member?.role === 'admin' ||
      (member?.role === 'member' && team.settings?.allowMemberInvites);

    if (!canInvite) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to invite members' },
        { status: 403 }
      );
    }

    // Check member limit
    const maxMembers = team.settings?.maxMembers || 5;
    if (team.members?.length >= maxMembers) {
      return NextResponse.json(
        { success: false, error: `Team has reached maximum of ${maxMembers} members` },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { email, role } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Check if already a member
    const existingMember = team.members?.find((m: any) => m.email === email);
    if (existingMember) {
      return NextResponse.json(
        { success: false, error: 'User is already a team member' },
        { status: 400 }
      );
    }

    const invitation = await enterpriseService.inviteMember({
      teamId,
      email,
      role: role || 'member',
      invitedBy: payload.sub,
      invitedByEmail: payload.email,
    });

    await logAudit({
      teamId,
      userId: payload.sub,
      userEmail: payload.email,
      action: 'member.invited',
      resource: 'member',
      details: { email, role },
    });

    return NextResponse.json({
      success: true,
      invitation,
      inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${invitation.token}`,
    });
  } catch (error: any) {
    console.error('Error inviting member:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Remove a member
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const { teamId } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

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

    // Check if user can remove members
    const member = team.members?.find((m: any) => m.userId === payload.sub);
    const canRemove = team.ownerId === payload.sub || member?.role === 'admin';
    const isSelf = userId === payload.sub;

    if (!canRemove && !isSelf) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to remove members' },
        { status: 403 }
      );
    }

    // Cannot remove owner
    if (userId === team.ownerId) {
      return NextResponse.json(
        { success: false, error: 'Cannot remove team owner' },
        { status: 400 }
      );
    }

    const removedMember = team.members?.find((m: any) => m.userId === userId);
    await enterpriseService.removeMember(teamId, userId, payload.sub);

    await logAudit({
      teamId,
      userId: payload.sub,
      userEmail: payload.email,
      action: isSelf ? 'member.left' : 'member.removed',
      resource: 'member',
      details: { removedUserId: userId, email: removedMember?.email },
    });

    return NextResponse.json({
      success: true,
      message: isSelf ? 'Left team' : 'Member removed',
    });
  } catch (error: any) {
    console.error('Error removing member:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








