export { };

import mongoose from 'mongoose';
import connectToDatabase from '../lib/db';

// Load env vars if needed, but we trust the default in db.ts for now
// or we can manually set it for the test
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/primus?authSource=admin';

async function verifyConnection() {
  console.log('Testing MongoDB connection...');
  try {
    const conn = await connectToDatabase();
    console.log(`✅ Connected to MongoDB: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);

    // Test a simple operation
    // Test a simple operation
    console.log('Verifying operation...');
    // const admin = new mongoose.mongo.Admin(conn.connection.db);
    // const buildInfo = await admin.buildInfo();

    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error);
    process.exit(1);
  }
}

verifyConnection();
