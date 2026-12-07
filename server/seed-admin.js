import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/User.js';
const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8 || Buffer.byteLength(ADMIN_PASSWORD) > 72) {
  console.error('Set ADMIN_EMAIL and valid ADMIN_PASSWORD');
  process.exit(1);
}
try {
  await mongoose.connect(MONGO_URI);
  await User.init();
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL.trim().toLowerCase() },
    {
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
      role: 'admin'
    },
    {
      upsert: true,
      runValidators: true
    }
  );
  console.log('Admin ready');
} finally {
  await mongoose.disconnect();
}