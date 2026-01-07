import mongoose, { Schema, Document } from 'mongoose';

export interface ITeamMember {
  userId: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: Date;
  invitedBy?: string;
}

export interface ITeam extends Document {
  name: string;
  slug: string;
  description?: string;
  avatar?: string;
  ownerId: string;
  members: ITeamMember[];
  plan: string;
  credits: number;
  settings: {
    allowMemberInvites: boolean;
    creditSharing: boolean;
    maxMembers: number;
    ssoEnabled: boolean;
    auditLogging: boolean;
  };
  metadata: {
    industry?: string;
    size?: string;
    website?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>({
  userId: { type: String, required: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['owner', 'admin', 'member', 'viewer'], default: 'member' },
  joinedAt: { type: Date, default: Date.now },
  invitedBy: String,
});

const TeamSchema = new Schema<ITeam>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: String,
  avatar: String,
  ownerId: { type: String, required: true },
  members: [TeamMemberSchema],
  plan: { type: String, default: 'free' },
  credits: { type: Number, default: 0 },
  settings: {
    allowMemberInvites: { type: Boolean, default: false },
    creditSharing: { type: Boolean, default: true },
    maxMembers: { type: Number, default: 5 },
    ssoEnabled: { type: Boolean, default: false },
    auditLogging: { type: Boolean, default: false },
  },
  metadata: {
    industry: String,
    size: String,
    website: String,
  },
}, {
  timestamps: true,
});

// Indexes
TeamSchema.index({ slug: 1 });
TeamSchema.index({ ownerId: 1 });
TeamSchema.index({ 'members.userId': 1 });
TeamSchema.index({ 'members.email': 1 });

// Generate slug from name
TeamSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  // @ts-ignore
  next();
});

export default mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema);

