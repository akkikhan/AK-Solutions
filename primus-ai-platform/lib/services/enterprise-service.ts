// Enterprise Service
// Handles team management, multi-tenancy, audit logging, and enterprise features

import crypto from 'crypto';

export interface TeamCreateParams {
  name: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  plan?: string;
}

export interface InviteParams {
  teamId: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  invitedBy: string;
  invitedByEmail: string;
}

export interface AuditLogParams {
  teamId?: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

// Mock data store for development
class MockEnterpriseStore {
  private teams: Map<string, any> = new Map();
  private invitations: Map<string, any> = new Map();
  private auditLogs: any[] = [];

  constructor() {
    // Create a demo team
    const demoTeam = {
      id: 'team-demo',
      name: 'Demo Team',
      slug: 'demo-team',
      description: 'A demo team for testing',
      ownerId: 'demo-user-id',
      members: [
        {
          userId: 'demo-user-id',
          email: 'demo@primussolutions.ai',
          name: 'Demo User',
          role: 'owner',
          joinedAt: new Date(),
        },
      ],
      plan: 'professional',
      credits: 5000,
      settings: {
        allowMemberInvites: true,
        creditSharing: true,
        maxMembers: 10,
        ssoEnabled: false,
        auditLogging: true,
      },
      metadata: {
        industry: 'Technology',
        size: '1-10',
        website: 'https://primussolutions.ai',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.teams.set(demoTeam.id, demoTeam);
  }

  // Teams
  getTeam(teamId: string) {
    return this.teams.get(teamId) || null;
  }

  getTeamBySlug(slug: string) {
    return Array.from(this.teams.values()).find(t => t.slug === slug) || null;
  }

  getUserTeams(userId: string) {
    return Array.from(this.teams.values()).filter(
      t => t.ownerId === userId || t.members.some((m: any) => m.userId === userId)
    );
  }

  createTeam(params: TeamCreateParams) {
    const teamId = `team-${Date.now()}`;
    const slug = params.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    const team = {
      id: teamId,
      name: params.name,
      slug,
      ownerId: params.ownerId,
      members: [
        {
          userId: params.ownerId,
          email: params.ownerEmail,
          name: params.ownerName,
          role: 'owner',
          joinedAt: new Date(),
        },
      ],
      plan: params.plan || 'free',
      credits: 0,
      settings: {
        allowMemberInvites: true,
        creditSharing: true,
        maxMembers: 5,
        ssoEnabled: false,
        auditLogging: false,
      },
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.teams.set(teamId, team);
    return team;
  }

  updateTeam(teamId: string, updates: any) {
    const team = this.teams.get(teamId);
    if (!team) return null;
    
    const updated = { ...team, ...updates, updatedAt: new Date() };
    this.teams.set(teamId, updated);
    return updated;
  }

  deleteTeam(teamId: string) {
    return this.teams.delete(teamId);
  }

  addMember(teamId: string, member: any) {
    const team = this.teams.get(teamId);
    if (!team) return null;
    
    team.members.push(member);
    team.updatedAt = new Date();
    this.teams.set(teamId, team);
    return team;
  }

  removeMember(teamId: string, userId: string) {
    const team = this.teams.get(teamId);
    if (!team) return null;
    
    team.members = team.members.filter((m: any) => m.userId !== userId);
    team.updatedAt = new Date();
    this.teams.set(teamId, team);
    return team;
  }

  updateMemberRole(teamId: string, userId: string, role: string) {
    const team = this.teams.get(teamId);
    if (!team) return null;
    
    const member = team.members.find((m: any) => m.userId === userId);
    if (member) {
      member.role = role;
      team.updatedAt = new Date();
      this.teams.set(teamId, team);
    }
    return team;
  }

  // Invitations
  createInvitation(params: InviteParams) {
    const token = crypto.randomBytes(32).toString('hex');
    const invitation = {
      id: `inv-${Date.now()}`,
      teamId: params.teamId,
      teamName: this.teams.get(params.teamId)?.name || 'Unknown Team',
      email: params.email,
      role: params.role,
      invitedBy: params.invitedBy,
      invitedByEmail: params.invitedByEmail,
      token,
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      createdAt: new Date(),
    };
    
    this.invitations.set(token, invitation);
    return invitation;
  }

  getInvitation(token: string) {
    return this.invitations.get(token) || null;
  }

  getPendingInvitations(email: string) {
    return Array.from(this.invitations.values()).filter(
      i => i.email === email && i.status === 'pending'
    );
  }

  acceptInvitation(token: string, userId: string, userName: string) {
    const invitation = this.invitations.get(token);
    if (!invitation || invitation.status !== 'pending') return null;
    
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    this.invitations.set(token, invitation);
    
    // Add member to team
    this.addMember(invitation.teamId, {
      userId,
      email: invitation.email,
      name: userName,
      role: invitation.role,
      joinedAt: new Date(),
      invitedBy: invitation.invitedBy,
    });
    
    return invitation;
  }

  declineInvitation(token: string) {
    const invitation = this.invitations.get(token);
    if (!invitation) return null;
    
    invitation.status = 'declined';
    this.invitations.set(token, invitation);
    return invitation;
  }

  // Audit Logs
  createAuditLog(params: AuditLogParams) {
    const log = {
      id: `log-${Date.now()}`,
      ...params,
      timestamp: new Date(),
    };
    this.auditLogs.push(log);
    
    // Keep only last 1000 logs in memory
    if (this.auditLogs.length > 1000) {
      this.auditLogs = this.auditLogs.slice(-1000);
    }
    
    return log;
  }

  getAuditLogs(params: { teamId?: string; userId?: string; limit?: number }) {
    let logs = [...this.auditLogs];
    
    if (params.teamId) {
      logs = logs.filter(l => l.teamId === params.teamId);
    }
    if (params.userId) {
      logs = logs.filter(l => l.userId === params.userId);
    }
    
    return logs.slice(-(params.limit || 100)).reverse();
  }
}

// Enterprise Service
class EnterpriseService {
  private mockStore: MockEnterpriseStore;
  private useMock: boolean;

  constructor() {
    this.mockStore = new MockEnterpriseStore();
    this.useMock = !process.env.MONGODB_URI;
  }

  // Team Management
  async createTeam(params: TeamCreateParams) {
    if (this.useMock) {
      return this.mockStore.createTeam(params);
    }
    
    // Real implementation would use MongoDB
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    const team = await Team.create({
      name: params.name,
      ownerId: params.ownerId,
      members: [{
        userId: params.ownerId,
        email: params.ownerEmail,
        name: params.ownerName,
        role: 'owner',
        joinedAt: new Date(),
      }],
      plan: params.plan || 'free',
    });
    
    return team;
  }

  async getTeam(teamId: string) {
    if (this.useMock) {
      return this.mockStore.getTeam(teamId);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findById(teamId);
  }

  async getTeamBySlug(slug: string) {
    if (this.useMock) {
      return this.mockStore.getTeamBySlug(slug);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findOne({ slug });
  }

  async getUserTeams(userId: string) {
    if (this.useMock) {
      return this.mockStore.getUserTeams(userId);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.find({
      $or: [
        { ownerId: userId },
        { 'members.userId': userId },
      ],
    });
  }

  async updateTeam(teamId: string, updates: any) {
    if (this.useMock) {
      return this.mockStore.updateTeam(teamId, updates);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findByIdAndUpdate(teamId, updates, { new: true });
  }

  async deleteTeam(teamId: string) {
    if (this.useMock) {
      return this.mockStore.deleteTeam(teamId);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findByIdAndDelete(teamId);
  }

  // Member Management
  async inviteMember(params: InviteParams) {
    if (this.useMock) {
      return this.mockStore.createInvitation(params);
    }
    
    const Invitation = (await import('../models/Invitation')).default;
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    const team = await Team.findById(params.teamId);
    if (!team) throw new Error('Team not found');
    
    const token = crypto.randomBytes(32).toString('hex');
    const invitation = await Invitation.create({
      teamId: params.teamId,
      teamName: team.name,
      email: params.email,
      role: params.role,
      invitedBy: params.invitedBy,
      invitedByEmail: params.invitedByEmail,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    
    return invitation;
  }

  async acceptInvitation(token: string, userId: string, userName: string) {
    if (this.useMock) {
      return this.mockStore.acceptInvitation(token, userId, userName);
    }
    
    const Invitation = (await import('../models/Invitation')).default;
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    const invitation = await Invitation.findOne({ token, status: 'pending' });
    if (!invitation) throw new Error('Invalid or expired invitation');
    
    // Update invitation
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();
    
    // Add member to team
    await Team.findByIdAndUpdate(invitation.teamId, {
      $push: {
        members: {
          userId,
          email: invitation.email,
          name: userName,
          role: invitation.role,
          joinedAt: new Date(),
          invitedBy: invitation.invitedBy,
        },
      },
    });
    
    return invitation;
  }

  async removeMember(teamId: string, userId: string, removedBy: string) {
    if (this.useMock) {
      return this.mockStore.removeMember(teamId, userId);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findByIdAndUpdate(
      teamId,
      { $pull: { members: { userId } } },
      { new: true }
    );
  }

  async updateMemberRole(teamId: string, userId: string, role: string) {
    if (this.useMock) {
      return this.mockStore.updateMemberRole(teamId, userId, role);
    }
    
    const Team = (await import('../models/Team')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return Team.findOneAndUpdate(
      { _id: teamId, 'members.userId': userId },
      { $set: { 'members.$.role': role } },
      { new: true }
    );
  }

  // Audit Logging
  async log(params: AuditLogParams) {
    if (this.useMock) {
      return this.mockStore.createAuditLog(params);
    }
    
    const AuditLog = (await import('../models/AuditLog')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    return AuditLog.create(params);
  }

  async getAuditLogs(params: { teamId?: string; userId?: string; limit?: number }) {
    if (this.useMock) {
      return this.mockStore.getAuditLogs(params);
    }
    
    const AuditLog = (await import('../models/AuditLog')).default;
    const connectToDatabase = (await import('../db')).default;
    await connectToDatabase();
    
    const query: any = {};
    if (params.teamId) query.teamId = params.teamId;
    if (params.userId) query.userId = params.userId;
    
    return AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(params.limit || 100);
  }

  // Usage & Analytics
  async getTeamUsageStats(teamId: string) {
    // Mock usage stats
    return {
      teamId,
      period: 'current_month',
      creditsUsed: 1250,
      creditsRemaining: 3750,
      toolUsage: {
        'text-generator': 450,
        'image-generator': 320,
        'code-assistant': 280,
        'pdf-tools': 200,
      },
      activeMembers: 4,
      totalGenerations: 1250,
      averageLatency: 1.2,
    };
  }
}

// Export singleton
export const enterpriseService = new EnterpriseService();

// Convenience exports
export async function createTeam(params: TeamCreateParams) {
  return enterpriseService.createTeam(params);
}

export async function getTeam(teamId: string) {
  return enterpriseService.getTeam(teamId);
}

export async function getUserTeams(userId: string) {
  return enterpriseService.getUserTeams(userId);
}

export async function inviteMember(params: InviteParams) {
  return enterpriseService.inviteMember(params);
}

export async function logAudit(params: AuditLogParams) {
  return enterpriseService.log(params);
}








