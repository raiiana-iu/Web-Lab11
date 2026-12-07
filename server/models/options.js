export default {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      delete ret.passwordHash;
    }
  }
};