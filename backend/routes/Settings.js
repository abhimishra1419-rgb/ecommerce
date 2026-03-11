const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Settings = require('../models/Settings');
const { protect, adminOnly } = require('../middleware/auth');

// Multer for QR image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `qr-code-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/settings/payment — public (needed in checkout)
router.get('/payment', async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'payment' });
    if (!setting) {
      return res.json({
        upiId: '',
        qrImage: '',
        businessName: 'ShopEase',
        instructions: 'Scan QR code and complete payment to proceed'
      });
    }
    res.json(setting.value);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/settings/payment — admin only, with QR image upload
router.put('/payment', protect, adminOnly, upload.single('qrImage'), async (req, res) => {
  try {
    const { upiId, businessName, instructions } = req.body;
    const existing = await Settings.findOne({ key: 'payment' });
    const currentValue = existing?.value || {};

    const newValue = {
      upiId: upiId || currentValue.upiId || '',
      businessName: businessName || currentValue.businessName || 'ShopEase',
      instructions: instructions || currentValue.instructions || 'Scan QR code and complete payment',
      qrImage: currentValue.qrImage || ''
    };

    // If new QR image uploaded
    if (req.file) {
      // Delete old QR image if exists
      if (currentValue.qrImage) {
        const oldPath = path.join(__dirname, '../uploads', path.basename(currentValue.qrImage));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      newValue.qrImage = `/uploads/${req.file.filename}`;
    }

    await Settings.findOneAndUpdate(
      { key: 'payment' },
      { key: 'payment', value: newValue },
      { upsert: true, new: true }
    );

    res.json(newValue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;