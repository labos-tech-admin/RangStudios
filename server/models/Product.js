import mongoose from 'mongoose';

const sizeSchema = new mongoose.Schema(
  {
    size: { type: String, required: true },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: 0 },
    category: {
      type: String,
      enum: ['T-Shirts', 'Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Shorts', 'Jackets', 'Kids', 'Accessories'],
      required: true,
    },
    gender: { type: String, enum: ['Men', 'Women', 'Unisex', 'Kids'], default: 'Unisex' },
    color: { type: String, default: '' },
    sizes: { type: [sizeSchema], default: [] },
    images: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.virtual('totalStock').get(function () {
  return (this.sizes || []).reduce((sum, s) => sum + (s.stock || 0), 0);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);
