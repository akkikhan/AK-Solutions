import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService } from '@/lib/services/enterprise-service';
import { authService } from '@/lib/services/auth-service';

// Get team audit logs
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const { teamId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');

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
    const canViewLogs = team.ownerId === payload.sub || member?.role === 'admin';
    if (!canViewLogs) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to view audit logs' },
        { status: 403 }
      );
    }

    // Check if audit logging is enabled
    if (!team.settings?.auditLogging) {
      return NextResponse.json({
        success: true,
        logs: [],
        message: 'Audit logging is not enabled for this team',
      });
    }

    const logs = await enterpriseService.getAuditLogs({ teamId, limit });

    return NextResponse.json({
      success: true,
      logs,
    });
  } catch (error: any) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}








