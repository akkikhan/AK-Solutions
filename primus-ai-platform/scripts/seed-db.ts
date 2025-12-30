
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectToDatabase from '../lib/db';
import App from '../lib/models/App';
import { mockAIApps } from '../lib/mock-data/apps';

// Load environment variables
dotenv.config({ path: '.env.local' });

async function seedApps() {
  try {
    console.log('Connecting to database...');
    await connectToDatabase();
    console.log('Connected to MongoDB');

    console.log('Clearing existing apps...');
    await App.deleteMany({});
    
    console.log(`Seeding ${mockAIApps.length} apps...`);
    await App.insertMany(mockAIApps);
    
    console.log('Apps seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding apps:', error);
    process.exit(1);
  }
}

seedApps();
