import mongoose, { Schema, Document } from 'mongoose';

export interface IInvitation extends Document {
  teamId: string;
  teamName: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  invitedBy: string;
  invitedByEmail: string;
  token: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  expiresAt: Date;
  createdAt: Date;
  acceptedAt?: Date;
}

const InvitationSchema = new Schema<IInvitation>({
  teamId: { type: String, required: true },
  teamName: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ['admin', 'member', 'viewer'], default: 'member' },
  invitedBy: { type: String, required: true },
  invitedByEmail: { type: String, required: true },
  token: { type: String, required: true, unique: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'expired'], default: 'pending' },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  acceptedAt: Date,
});

// Indexes
InvitationSchema.index({ token: 1 });
InvitationSchema.index({ teamId: 1, email: 1 });
InvitationSchema.index({ email: 1, status: 1 });
InvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired

export default mongoose.models.Invitation || mongoose.model<IInvitation>('Invitation', InvitationSchema);








