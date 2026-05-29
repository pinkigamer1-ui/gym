const express = require('express');
const router = express.Router();
const Program = require('../models/Program');
const Purchase = require('../models/Purchase');
const auth = require('../middleware/auth');

// ✅ ADMIN - Kreiraj novi program
router.post('/create', auth, async (req, res) => {
  try {
    // Provjeri je li admin
    if (req.userRole !== 'admin') {
      return res.status(403).json({ greška: 'Samo admin može kreirati programe' });
    }

    const { title, description, price, workoutDays } = req.body;

    const program = new Program({
      title,
      description,
      price,
      workoutDays,
      createdBy: req.userId
    });

    await program.save();
    res.status(201).json({ poruka: 'Program kreiran!', program });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

// ✅ SVI - Vidi sve programe (shop)
router.get('/all', async (req, res) => {
  try {
    const programs = await Program.find()
      .populate('createdBy', 'email');
    res.json(programs);
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

// ✅ KORISNIK - Kupi program
router.post('/buy/:programId', auth, async (req, res) => {
  try {
    const program = await Program.findById(req.params.programId);
    if (!program) {
      return res.status(404).json({ greška: 'Program ne postoji' });
    }

    // Provjeri je li već kupio
    const existingPurchase = await Purchase.findOne({
      user: req.userId,
      program: req.params.programId,
      active: true
    });

    if (existingPurchase) {
      return res.status(400).json({ greška: 'Već si kupio ovaj program' });
    }

    // Kreiraj kupnju (6 mjeseci = 180 dana)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + program.duration);

    const purchase = new Purchase({
      user: req.userId,
      program: req.params.programId,
      expiresAt
    });

    await purchase.save();
    res.status(201).json({ 
      poruka: 'Program kupljen!', 
      purchase,
      expiresAt 
    });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

// ✅ KORISNIK - Vidi svoje kupljene programe (PRIJE /:id!)
router.get('/my-programs', auth, async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.userId, active: true })
      .populate('program');
    
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

// ✅ KORISNIK - Vidi jedan program (NAKON /my-programs!)
router.get('/:id', async (req, res) => {
  try {
    const program = await Program.findById(req.params.id)
      .populate('createdBy', 'email');
    if (!program) {
      return res.status(404).json({ greška: 'Program ne postoji' });
    }
    res.json(program);
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

module.exports = router;