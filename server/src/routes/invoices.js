import express from 'express';
import mongoose from 'mongoose';
import Invoice from '../models/Invoice.js';
import Party from '../models/Party.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All invoice endpoints require authentication
router.use(protect);

// Helper to suggest the next sequential invoice number
const computeNextInvoiceNumber = (latestInvoiceNo) => {
  if (!latestInvoiceNo) return 'DC-001';
  const match = String(latestInvoiceNo).match(/^(.*?)(\d+)$/);
  if (!match) return `${latestInvoiceNo}-1`;
  const prefix = match[1];
  const digits = match[2];
  const nextNum = String(parseInt(digits, 10) + 1).padStart(digits.length, '0');
  return `${prefix}${nextNum}`;
};

// GET /api/invoices/next-number
router.get('/next-number', async (req, res) => {
  try {
    const latest = await Invoice.findOne({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('invoiceNo');

    const nextInvoiceNo = computeNextInvoiceNumber(latest?.invoiceNo);
    res.json({ nextInvoiceNo });
  } catch (err) {
    console.error('Next invoice number error:', err);
    res.status(500).json({ message: 'Failed to generate next invoice number.' });
  }
});

// GET /api/invoices - List saved invoices & stats (read-only archive)
router.get('/', async (req, res) => {
  try {
    const { search = '', sort = 'newest' } = req.query;
    const baseFilter = { user: req.user._id };

    const allUserInvoices = await Invoice.find(baseFilter).select(
      'totalAfterTax createdAt invoiceNo'
    );

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    let totalRevenue = 0;
    let thisMonthCount = 0;
    let thisMonthRevenue = 0;

    for (const inv of allUserInvoices) {
      const amount = Number(inv.totalAfterTax) || 0;
      totalRevenue += amount;
      if (new Date(inv.createdAt) >= startOfMonth) {
        thisMonthCount += 1;
        thisMonthRevenue += amount;
      }
    }

    const queryFilter = { ...baseFilter };
    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      const regex = new RegExp(trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      queryFilter.$or = [
        { invoiceNo: regex },
        { partyName: regex },
        { partyGst: regex },
        { chNo: regex },
        { invoiceDate: regex },
      ];
    }

    let sortSpec = { createdAt: -1 };
    if (sort === 'oldest') sortSpec = { createdAt: 1 };
    else if (sort === 'highest') sortSpec = { totalAfterTax: -1, createdAt: -1 };
    else if (sort === 'lowest') sortSpec = { totalAfterTax: 1, createdAt: -1 };

    const invoices = await Invoice.find(queryFilter).sort(sortSpec);

    const latestInv = await Invoice.findOne(baseFilter)
      .sort({ createdAt: -1 })
      .select('invoiceNo createdAt');

    res.json({
      invoices,
      stats: {
        totalInvoices: allUserInvoices.length,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        thisMonthCount,
        thisMonthRevenue: Number(thisMonthRevenue.toFixed(2)),
        latestInvoiceNo: latestInv?.invoiceNo || null,
      },
    });
  } catch (err) {
    console.error('List invoices error:', err);
    res.status(500).json({ message: 'Failed to load invoice history.' });
  }
});

// GET /api/invoices/:id - Retrieve single read-only invoice record
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid invoice ID.' });
    }

    const invoice = await Invoice.findOne({ _id: id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    res.json({ invoice });
  } catch (err) {
    console.error('Get invoice error:', err);
    res.status(500).json({ message: 'Failed to load invoice details.' });
  }
});

// POST /api/invoices - Save new invoice snapshot (immutable once saved)
router.post('/', async (req, res) => {
  try {
    const payload = req.body;

    const partyName = payload.partyName?.trim();
    const invoiceNo = payload.invoiceNo?.trim();
    const invoiceDate = payload.invoiceDate?.trim();

    if (!partyName) {
      return res.status(400).json({ message: 'Party Name (M/s.) is required.' });
    }
    if (!invoiceNo) {
      return res.status(400).json({ message: 'Invoice No. is required.' });
    }
    if (!invoiceDate) {
      return res.status(400).json({ message: 'Invoice Date is required.' });
    }

    const duplicate = await Invoice.findOne({
      user: req.user._id,
      invoiceNo,
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Invoice No. "${invoiceNo}" already exists in your history. Please use a new Invoice No.`,
      });
    }

    const rawItems = Array.isArray(payload.items) ? payload.items : [];
    const cleanedItems = rawItems
      .map((item) => ({
        srNo: String(item.srNo ?? '').trim(),
        particulars: String(item.particulars ?? '').trim(),
        hsnSac: String(item.hsnSac ?? '').trim(),
        qty: String(item.qty ?? '').trim(),
        rate: String(item.rate ?? '').trim(),
        amount: String(item.amount ?? '').trim(),
      }))
      .filter(
        (item) =>
          item.particulars ||
          item.hsnSac ||
          item.qty ||
          item.rate ||
          item.amount
      );

    if (cleanedItems.length === 0) {
      return res
        .status(400)
        .json({ message: 'Please enter at least one item row in the invoice.' });
    }

    const allowedTemplates = ['classic', 'modern-atelier', 'royal-minimal'];
    const templateId = allowedTemplates.includes(payload.templateId)
      ? payload.templateId
      : 'classic';
    const hexColorRegex = /^#[0-9a-fA-F]{6}$/;
    const backgroundColor = hexColorRegex.test(payload.backgroundColor || '')
      ? payload.backgroundColor
      : '#f6e9a6';
    const accentColor = hexColorRegex.test(payload.accentColor || '')
      ? payload.accentColor
      : '#8f0b0b';

    const invoice = await Invoice.create({
      user: req.user._id,
      templateId,
      backgroundColor,
      accentColor,
      headerGreeting: payload.headerGreeting?.trim() || 'Shree Ganeshaya Namah',
      invoiceTitle: payload.invoiceTitle?.trim() || 'TAX INVOICE',
      headerPhone: payload.headerPhone?.trim() || 'Mo. 76987 88783',
      companyName: payload.companyName?.trim() || 'Dwarkesh Creation',
      companyTagline:
        payload.companyTagline?.trim() || 'All Types Exclusive Fancy Embroidery Work',
      companyAddress:
        payload.companyAddress?.trim() ||
        '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
      companyGst: payload.companyGst?.trim() || '24GBHPS1073M1Z8',

      partyName,
      partyAddressLine1: payload.partyAddressLine1?.trim() || '',
      partyAddressLine2: payload.partyAddressLine2?.trim() || '',
      partyGst: (payload.partyGst || '').trim().toUpperCase(),
      partyPhone: payload.partyPhone?.trim() || '',

      invoiceNo,
      invoiceDate,
      chNo: payload.chNo?.trim() || '',
      chDate: payload.chDate?.trim() || '',

      items: cleanedItems,

      subtotal: Number(payload.subtotal) || 0,
      discountPercent: String(payload.discountPercent ?? '10').trim(),
      discountAmount: Number(payload.discountAmount) || 0,
      totalBeforeTax: Number(payload.totalBeforeTax) || 0,
      sgstPercent: String(payload.sgstPercent ?? '2.5').trim(),
      sgstAmount: Number(payload.sgstAmount) || 0,
      cgstPercent: String(payload.cgstPercent ?? '2.5').trim(),
      cgstAmount: Number(payload.cgstAmount) || 0,
      igstPercent: String(payload.igstPercent ?? '').trim(),
      igstAmount: Number(payload.igstAmount) || 0,
      totalTaxAmount: Number(payload.totalTaxAmount) || 0,
      totalAfterTax: Number(payload.totalAfterTax) || 0,

      amountInWords: payload.amountInWords?.trim() || '',

      terms:
        Array.isArray(payload.terms) && payload.terms.length > 0
          ? payload.terms.map((t) => String(t).trim()).filter(Boolean)
          : [
              'Interest at 2% per month will charged amount remaining unpaid from.',
              'Complaints of any regarding this invoice must be settled within 24 hour.',
              'Subject to surat Jurisdiction.',
            ],
      forCompany: payload.forCompany?.trim() || 'For, Dwarkesh Creation',
      signatoryTitle: payload.signatoryTitle?.trim() || 'Proprietor',
    });

    // Remember party in directory automatically for future auto-fill
    try {
      const partyNameLower = partyName.toLowerCase();
      const existingParty = await Party.findOne({ user: req.user._id, partyNameLower });
      await Party.findOneAndUpdate(
        { user: req.user._id, partyNameLower },
        {
          $set: {
            user: req.user._id,
            partyName,
            partyNameLower,
            partyAddressLine1: payload.partyAddressLine1?.trim() || '',
            partyAddressLine2: payload.partyAddressLine2?.trim() || '',
            partyGst: (payload.partyGst || '').trim().toUpperCase(),
            phone: payload.partyPhone?.trim() || existingParty?.phone || '',
          },
        },
        { upsert: true }
      );
    } catch (partyErr) {
      console.warn('Auto-save party skipped:', partyErr.message);
    }

    res.status(201).json({
      message: 'Invoice saved to history successfully',
      invoice,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstErr = Object.values(err.errors)[0]?.message || 'Invalid invoice data';
      return res.status(400).json({ message: firstErr });
    }
    console.error('Create invoice error:', err);
    res.status(500).json({ message: 'Failed to save invoice.' });
  }
});

export default router;
