import mongoose, { Schema, Document } from 'mongoose';

export interface IApp extends Document {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  icon: string;
  category: string;
  features: string[];
  creditCost: number;
  isPopular?: boolean;
  isFeatured?: boolean;
  isNewApp?: boolean;
  status: string;
  usage: number;
  rating: number;
  reviews: number;
}

const AppSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  shortDescription: { type: String, required: true },
  icon: { type: String, required: true },
  category: { type: String, required: true },
  features: { type: [String], default: [] },
  creditCost: { type: Number, required: true },
  isPopular: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isNewApp: { type: Boolean, default: false },
  status: { type: String, default: 'active' },
  usage: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
});

export default mongoose.models.App || mongoose.model<IApp>('App', AppSchema);

