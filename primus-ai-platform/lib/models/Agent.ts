import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAgent extends Document {
    userId: string;
    name: string;
    description?: string;
    modelName: string; // Renamed from model to avoid conflict with Mongoose Document.model
    systemPrompt?: string;
    tools: string[];
    temperature?: number;
    maxTokens?: number;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
    {
        userId: { type: String, required: true, index: true },
        name: { type: String, required: true },
        description: { type: String },
        modelName: { type: String, required: true, default: 'llama3.2:latest' },
        systemPrompt: { type: String },
        tools: [{ type: String }],
        temperature: { type: Number, default: 0.7 },
        maxTokens: { type: Number, default: 1024 },
        isPublic: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const Agent: Model<IAgent> =
    mongoose.models.Agent || mongoose.model<IAgent>('Agent', AgentSchema);

export default Agent;
