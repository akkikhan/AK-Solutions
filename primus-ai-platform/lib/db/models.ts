import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IConversation extends Document {
    userId: string;
    title: string;
    toolId: string;
    summary?: string;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
    {
        userId: { type: String, required: true, index: true }, // Mock user ID for now
        title: { type: String, required: true },
        toolId: { type: String, required: true }, // e.g., 'text-generator', 'image-generator'
        summary: { type: String },
        metadata: { type: Map, of: String },
    },
    { timestamps: true }
);

export const Conversation: Model<IConversation> =
    mongoose.models.Conversation || mongoose.model<IConversation>('Conversation', ConversationSchema);


export interface IMessage extends Document {
    conversationId: mongoose.Types.ObjectId;
    role: 'user' | 'assistant' | 'system';
    content: string;
    modelName?: string; // Renamed from model to avoid conflict with Mongoose Document
    tokens?: number;
    metadata?: Record<string, unknown>;
    createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
    {
        conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
        role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
        content: { type: String, required: true },
        modelName: { type: String },
        tokens: { type: Number },
        metadata: { type: Map, of: String },
    },
    { timestamps: true }
);

export const Message: Model<IMessage> =
    mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    image?: string;
    credits: number;
    provider?: string;
    role: 'user' | 'admin';
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, index: true },
        password: { type: String }, // Optional for OAuth users
        image: { type: String },
        credits: { type: Number, default: 100 },
        provider: { type: String, default: 'credentials' },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
    },
    { timestamps: true }
);

export const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
