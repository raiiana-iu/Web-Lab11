import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/User.js';
import Author from './models/Author.js';
import Book from './models/Book.js';
const p = process.env.SEED_PASSWORD;
if (!p || p.length < 8 || Buffer.byteLength(p) > 72) {
  console.error('Set valid SEED_PASSWORD');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);

  await Book.deleteMany({});
  await Author.deleteMany({});
  await User.deleteMany({});
  await Book.syncIndexes();

  const passwordHash = await bcrypt.hash(p, 12);

  const users = await User.create([
    { email: 'one@example.com', passwordHash },
    { email: 'two@example.com', passwordHash },
    { email: 'admin@example.com', passwordHash, role: 'admin' }
  ]);

  const authors = await Author.create([
    'Jane Austen',
    'George Orwell',
    'Mary Shelley',
    'Jules Verne'
  ].map(name => ({ name })));

  await Book.create([
    'Emma',
    'Persuasion',
    '1984',
    'Animal Farm',
    'Frankenstein',
    'The Last Man',
    'Journey to the Centre of the Earth',
    'Around the World in Eighty Days'
  ].map((title, i) => ({
    title,
    author: authors[Math.floor(i / 2)]._id,
    owner: users[i < 5 ? 0 : 1]._id,
    year: 1900,
    genre: ['fiction', 'fantasy', 'history'][i % 3],
    read: i < 3,
    rating: i < 3 ? 4 : null,
    tags: i < 3 ? ['classic'] : []
  })));

  console.log('Seed complete');
} finally {
  await mongoose.disconnect();
}