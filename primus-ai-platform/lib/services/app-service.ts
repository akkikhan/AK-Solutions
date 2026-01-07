
import connectToDatabase from '@/lib/db';
import App, { IApp } from '@/lib/models/App';
import { AIApp } from '@/lib/types';

export class AppService {
  static async getAppBySlug(slug: string): Promise<AIApp | null> {
    await connectToDatabase();
    // Use lean() to get a plain JS object instead of a Mongoose document
    const app = await App.findOne({ slug }).lean();
    if (!app) return null;
    
    return AppService.mapToAIApp(app);
  }

  static async getAllApps(): Promise<AIApp[]> {
    await connectToDatabase();
    const apps = await App.find({ status: 'active' }).lean();
    return apps.map(AppService.mapToAIApp);
  }

  static async getAppsByCategory(category: string): Promise<AIApp[]> {
    await connectToDatabase();
    const apps = await App.find({ category, status: 'active' }).lean();
    return apps.map(AppService.mapToAIApp);
  }

  private static mapToAIApp(doc: any): AIApp {
    // Map _id to id if needed, though our schema defines id explicitly
    return {
      ...doc,
      id: doc.id || doc._id.toString(),
      // Ensure arrays are arrays
      features: doc.features || [],
    };
  }
}










