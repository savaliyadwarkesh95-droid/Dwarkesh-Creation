import mongoose from 'mongoose';

const partySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    partyName: {
      type: String,
      required: [true, 'Party name is required'],
      trim: true,
    },
    partyNameLower: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    partyAddressLine1: { type: String, trim: true, default: '' },
    partyAddressLine2: { type: String, trim: true, default: '' },
    partyGst: { type: String, trim: true, uppercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

partySchema.index({ user: 1, partyNameLower: 1 }, { unique: true });
partySchema.index({ user: 1, updatedAt: -1 });

const Party = mongoose.model('Party', partySchema);
export default Party;

