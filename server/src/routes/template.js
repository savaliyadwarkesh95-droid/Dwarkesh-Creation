import express from 'express';
import UserTemplate from '../models/UserTemplate.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

const ALLOWED_TEMPLATES = ['classic', 'modern-atelier', 'royal-minimal'];
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

// GET /api/template - Fetch logged-in user's saved default invoice template
router.get('/', async (req, res) => {
  try {
    const template = await UserTemplate.findOne({ user: req.user._id }).lean();
    res.json({ template: template || null });
  } catch (err) {
    console.error('Get user template error:', err);
    res.status(500).json({ message: 'Failed to load saved template.' });
  }
});

// PUT /api/template - Save/update logged-in user's default invoice template
router.put('/', async (req, res) => {
  try {
    const payload = req.body || {};

    const templateId = ALLOWED_TEMPLATES.includes(payload.templateId)
      ? payload.templateId
      : 'classic';
    const backgroundColor = HEX_COLOR_RE.test(payload.backgroundColor || '')
      ? payload.backgroundColor
      : '#f6e9a6';
    const accentColor = HEX_COLOR_RE.test(payload.accentColor || '')
      ? payload.accentColor
      : '#8f0b0b';

    const cleanedTerms =
      Array.isArray(payload.terms) && payload.terms.length > 0
        ? payload.terms.map((t) => String(t ?? '').trim()).filter(Boolean)
        : [
            'Interest at 2% per month will charged amount remaining unpaid from.',
            'Complaints of any regarding this invoice must be settled within 24 hour.',
            'Subject to surat Jurisdiction.',
          ];

    const updateDoc = {
      user: req.user._id,
      templateId,
      backgroundColor,
      accentColor,
      headerGreeting: payload.headerGreeting?.trim() ?? 'Shree Ganeshaya Namah',
      invoiceTitle: payload.invoiceTitle?.trim() || 'TAX INVOICE',
      headerPhone: payload.headerPhone?.trim() ?? 'Mo. 76987 88783',
      companyName: payload.companyName?.trim() || 'Dwarkesh Creation',
      companyTagline:
        payload.companyTagline?.trim() ?? 'All Types Exclusive Fancy Embroidery Work',
      companyAddress:
        payload.companyAddress?.trim() ??
        '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
      companyGst: payload.companyGst?.trim() ?? '24GBHPS1073M1Z8',
      discountPercent: String(payload.discountPercent ?? '10').trim(),
      sgstPercent: String(payload.sgstPercent ?? '2.5').trim(),
      cgstPercent: String(payload.cgstPercent ?? '2.5').trim(),
      igstPercent: String(payload.igstPercent ?? '').trim(),
      terms: cleanedTerms,
      forCompany: payload.forCompany?.trim() || 'For, Dwarkesh Creation',
      signatoryTitle: payload.signatoryTitle?.trim() || 'Proprietor',
    };

    const template = await UserTemplate.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateDoc },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: 'Default template saved for your account.',
      template,
    });
  } catch (err) {
    console.error('Save user template error:', err);
    res.status(500).json({ message: 'Failed to save default template.' });
  }
});

// DELETE /api/template - Reset user's saved template back to factory defaults
router.delete('/', async (req, res) => {
  try {
    await UserTemplate.deleteOne({ user: req.user._id });
    res.json({ message: 'Template reset to factory defaults.' });
  } catch (err) {
    console.error('Delete user template error:', err);
    res.status(500).json({ message: 'Failed to reset saved template.' });
  }
});

export default router;
