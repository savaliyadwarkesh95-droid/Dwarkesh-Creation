import mongoose from 'mongoose';

const userTemplateSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    templateId: {
      type: String,
      enum: ['classic', 'modern-atelier', 'royal-minimal'],
      default: 'classic',
    },
    backgroundColor: {
      type: String,
      trim: true,
      default: '#f6e9a6',
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#8f0b0b',
    },
    headerGreeting: { type: String, trim: true, default: 'Shree Ganeshaya Namah' },
    invoiceTitle: { type: String, trim: true, default: 'TAX INVOICE' },
    headerPhone: { type: String, trim: true, default: 'Mo. 76987 88783' },
    companyName: { type: String, trim: true, default: 'Dwarkesh Creation' },
    companyTagline: {
      type: String,
      trim: true,
      default: 'All Types Exclusive Fancy Embroidery Work',
    },
    companyAddress: {
      type: String,
      trim: true,
      default: '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
    },
    companyGst: { type: String, trim: true, default: '24GBHPS1073M1Z8' },

    discountPercent: { type: String, trim: true, default: '10' },
    sgstPercent: { type: String, trim: true, default: '2.5' },
    cgstPercent: { type: String, trim: true, default: '2.5' },
    igstPercent: { type: String, trim: true, default: '' },

    terms: {
      type: [String],
      default: [
        'Interest at 2% per month will charged amount remaining unpaid from.',
        'Complaints of any regarding this invoice must be settled within 24 hour.',
        'Subject to surat Jurisdiction.',
      ],
    },
    forCompany: { type: String, trim: true, default: 'For, Dwarkesh Creation' },
    signatoryTitle: { type: String, trim: true, default: 'Proprietor' },
  },
  { timestamps: true }
);

const UserTemplate = mongoose.model('UserTemplate', userTemplateSchema);
export default UserTemplate;
