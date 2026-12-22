import mongoose from "mongoose";

let pending;
export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URL) throw new Error("Missing MONGODB_URL");
  pending ??= mongoose.connect(process.env.MONGODB_URL, {
    serverSelectionTimeoutMS: 5000,
  }).finally(() => { pending = undefined; });
  await pending;
}
