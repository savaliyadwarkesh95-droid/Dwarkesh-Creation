import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema(
  {
    srNo: { type: String, trim: true, default: '' },
    particulars: { type: String, trim: true, default: '' },
    hsnSac: { type: String, trim: true, default: '' },
    qty: { type: String, trim: true, default: '' },
    rate: { type: String, trim: true, default: '' },
    amount: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
    // Header fields (editable in Create, locked snapshot in History)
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

    // Party & Invoice Metadata
    partyName: {
      type: String,
      required: [true, 'Party name (M/s.) is required'],
      trim: true,
    },
    partyAddressLine1: { type: String, trim: true, default: '' },
    partyAddressLine2: { type: String, trim: true, default: '' },
    partyGst: { type: String, trim: true, uppercase: true, default: '' },
    partyPhone: { type: String, trim: true, default: '' },

    invoiceNo: {
      type: String,
      required: [true, 'Invoice No. is required'],
      trim: true,
    },
    invoiceDate: {
      type: String,
      required: [true, 'Invoice Date is required'],
      trim: true,
    },
    chNo: { type: String, trim: true, default: '' },
    chDate: { type: String, trim: true, default: '' },

    // Line items
    items: {
      type: [invoiceItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one line item is required',
      },
    },

    // Discount & Tax breakdown
    subtotal: { type: Number, default: 0 },
    discountPercent: { type: String, trim: true, default: '10' },
    discountAmount: { type: Number, default: 0 },
    totalBeforeTax: { type: Number, default: 0 },
    sgstPercent: { type: String, trim: true, default: '2.5' },
    sgstAmount: { type: Number, default: 0 },
    cgstPercent: { type: String, trim: true, default: '2.5' },
    cgstAmount: { type: Number, default: 0 },
    igstPercent: { type: String, trim: true, default: '' },
    igstAmount: { type: Number, default: 0 },
    totalTaxAmount: { type: Number, default: 0 },
    totalAfterTax: { type: Number, default: 0 },

    // Amount in words
    amountInWords: { type: String, trim: true, default: '' },

    // Footer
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

invoiceSchema.index({ user: 1, createdAt: -1 });
invoiceSchema.index({ user: 1, invoiceNo: 1 });
invoiceSchema.index({ user: 1, totalAfterTax: -1, createdAt: -1 });
invoiceSchema.index({ user: 1, totalAfterTax: 1, createdAt: -1 });

const Invoice = mongoose.model('Invoice', invoiceSchema);
export default Invoice;
