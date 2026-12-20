import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDb(env.mongoUri);
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}

const server = createApp().listen(env.port, () => console.log(`API running on port ${env.port}`));

// Render sends SIGTERM before each redeploy. Finish open requests first, then close the database.
process.on('SIGTERM', () => {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
});
