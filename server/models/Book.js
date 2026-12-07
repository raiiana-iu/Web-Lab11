import mongoose from 'mongoose';
import options from './options.js';
const schema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Author',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  year: {
    type: Number,
    required: true,
    min: 1000,
    max: new Date().getFullYear()
  },
  genre: {
    type: String,
    enum: ['fiction', 'non-fiction', 'fantasy', 'science', 'history', 'mystery', 'other'],
    default: 'other'
  },
  read: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: null,
    validate: v => v === null || Number.isInteger(v)
  },
  tags: {
    type: [{
      type: String,
      trim: true,
      lowercase: true,
      minlength: 1,
      maxlength: 20
    }],
    validate: v => v.length <= 5
  }
}, options);

schema.index(
  { owner: 1, title: 1, author: 1 },
  {
    unique: true,
    collation: {
      locale: 'en',
      strength: 2
    }
  }
);

export default mongoose.model('Book', schema);