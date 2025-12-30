import { NextRequest, NextResponse } from 'next/server';
import { checkOllamaAvailable, listOllamaModels, getDefaultModel } from '@/lib/services/ollama';

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    ollama: {
      available: boolean;
      models: string[];
      defaultModel: string | null;
      latency: number | null;
    };
    database: {
      available: boolean;
      latency: number | null;
    };
    storage: {
      available: boolean;
      type: 'local' | 'azure' | 'none';
    };
  };
  version: string;
  environment: string;
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  // Check Ollama
  let ollamaAvailable = false;
  let ollamaModels: string[] = [];
  let ollamaDefaultModel: string | null = null;
  let ollamaLatency: number | null = null;
  
  try {
    const ollamaStart = Date.now();
    ollamaAvailable = await checkOllamaAvailable();
    ollamaLatency = Date.now() - ollamaStart;
    
    if (ollamaAvailable) {
      ollamaModels = await listOllamaModels();
      ollamaDefaultModel = await getDefaultModel();
    }
  } catch (error) {
    console.error('Ollama health check failed:', error);
  }
  
  // Check Database (MongoDB)
  let dbAvailable = false;
  let dbLatency: number | null = null;
  
  try {
    const dbStart = Date.now();
    // Import and connect to database
    const connectToDatabase = (await import('@/lib/db')).default;
    const mongoose = await connectToDatabase();
    
    // Check if connected (readyState: 0=disconnected, 1=connected, 2=connecting, 3=disconnecting)
    if (mongoose.connection.readyState === 1) {
      dbAvailable = true;
      dbLatency = Date.now() - dbStart;
    }
  } catch (error) {
    console.error('Database health check failed:', error);
  }
  
  // Check Storage
  const storageType = process.env.AZURE_BLOB_CONNECTION_STRING 
    ? 'azure' 
    : 'local';
  
  // Determine overall status
  let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
  
  if (!ollamaAvailable && !dbAvailable) {
    status = 'unhealthy';
  } else if (!ollamaAvailable || !dbAvailable) {
    status = 'degraded';
  }
  
  const healthStatus: HealthStatus = {
    status,
    timestamp: new Date().toISOString(),
    services: {
      ollama: {
        available: ollamaAvailable,
        models: ollamaModels,
        defaultModel: ollamaDefaultModel,
        latency: ollamaLatency,
      },
      database: {
        available: dbAvailable,
        latency: dbLatency,
      },
      storage: {
        available: true, // Local storage always available
        type: storageType,
      },
    },
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  };
  
  return NextResponse.json(healthStatus, {
    status: status === 'unhealthy' ? 503 : 200,
  });
}

