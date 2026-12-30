import express from 'express';
import mongoose from 'mongoose';
import Party from '../models/Party.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// GET /api/parties - List user's saved parties (optionally filtered by ?search=)
router.get('/', async (req, res) => {
  try {
    const { search = '' } = req.query;
    const filter = { user: req.user._id };

    const trimmed = String(search).trim();
    if (trimmed) {
      const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { partyName: regex },
        { partyGst: regex },
        { phone: regex },
      ];
    }

    const parties = await Party.find(filter).sort({ updatedAt: -1 }).limit(200).lean();
    res.json({ parties });
  } catch (err) {
    console.error('List parties error:', err);
    res.status(500).json({ message: 'Failed to load saved parties.' });
  }
});

// POST /api/parties - Create or update a saved party
router.post('/', async (req, res) => {
  try {
    const partyName = req.body?.partyName?.trim();
    if (!partyName) {
      return res.status(400).json({ message: 'Party Name (M/s.) is required.' });
    }

    const partyNameLower = partyName.toLowerCase();
    const party = await Party.findOneAndUpdate(
      { user: req.user._id, partyNameLower },
      {
        $set: {
          user: req.user._id,
          partyName,
          partyNameLower,
          partyAddressLine1: req.body?.partyAddressLine1?.trim() || '',
          partyAddressLine2: req.body?.partyAddressLine2?.trim() || '',
          partyGst: (req.body?.partyGst || '').trim().toUpperCase(),
          phone: req.body?.phone?.trim() || '',
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({ message: 'Party saved successfully.', party });
  } catch (err) {
    console.error('Save party error:', err);
    res.status(500).json({ message: 'Failed to save party details.' });
  }
});

// DELETE /api/parties/:id - Delete a saved party
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid party ID.' });
    }

    const deleted = await Party.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Party not found.' });
    }

    res.json({ message: 'Party removed from saved list.' });
  } catch (err) {
    console.error('Delete party error:', err);
    res.status(500).json({ message: 'Failed to delete party.' });
  }
});

export default router;

