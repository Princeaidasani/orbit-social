import mongoose from 'mongoose';

export async function connectDb(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  // Wait for the indexes, so unique emails and usernames are enforced from the first request.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}
