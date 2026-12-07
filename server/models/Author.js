import mongoose from 'mongoose';
import options from './options.js';
export default mongoose.model('Author', new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100,
    unique: true
  },
  born: {
    type: Number,
    min: 1000,
    max: new Date().getFullYear()
  }
}, options));