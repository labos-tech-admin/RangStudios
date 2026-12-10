import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
  {
    by: { type: String, enum: ['customer', 'admin'], required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const complaintSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
    replies: { type: [replySchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
