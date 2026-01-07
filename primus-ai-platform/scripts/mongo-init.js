// MongoDB Initialization Script
// Creates the primus database and initial collections

db = db.getSiblingDB('primus');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'name', 'credits', 'plan'],
      properties: {
        email: {
          bsonType: 'string',
          description: 'User email address - required'
        },
        name: {
          bsonType: 'string',
          description: 'User display name - required'
        },
        credits: {
          bsonType: 'int',
          minimum: 0,
          description: 'User credit balance - required'
        },
        plan: {
          enum: ['free', 'starter', 'professional', 'enterprise'],
          description: 'User subscription plan - required'
        },
        avatar: {
          bsonType: 'string',
          description: 'User avatar URL'
        },
        createdAt: {
          bsonType: 'date',
          description: 'Account creation timestamp'
        },
        updatedAt: {
          bsonType: 'date',
          description: 'Last update timestamp'
        },
        lastLogin: {
          bsonType: 'date',
          description: 'Last login timestamp'
        }
      }
    }
  }
});

db.createCollection('creditTransactions');
db.createCollection('generatedContent');
db.createCollection('sessions');

// Create indexes for users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });
db.users.createIndex({ plan: 1 });

// Create indexes for credit transactions
db.creditTransactions.createIndex({ userId: 1, createdAt: -1 });
db.creditTransactions.createIndex({ type: 1 });

// Create indexes for generated content
db.generatedContent.createIndex({ userId: 1, createdAt: -1 });
db.generatedContent.createIndex({ toolId: 1 });
db.generatedContent.createIndex({ type: 1 });

// Create indexes for sessions
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
db.sessions.createIndex({ userId: 1 });

// Insert demo user
db.users.insertOne({
  email: 'demo@primussolutions.ai',
  name: 'Demo User',
  credits: 5000,
  plan: 'professional',
  avatar: '/images/avatars/demo-user.png',
  createdAt: new Date(),
  updatedAt: new Date(),
  lastLogin: new Date()
});

print('Primus database initialized successfully!');
print('Demo user created: demo@primussolutions.ai');








