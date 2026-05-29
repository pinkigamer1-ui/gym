const express = require('express');
const router = express.Router();
const paypal = require('paypal-rest-sdk');
const Purchase = require('../models/Purchase');
const Program = require('../models/Program');
const auth = require('../middleware/auth');

// ✅ Konfiguracija PayPal-a
paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET
});

// ✅ KORISNIK - Počni sa PayPal plaćanjem
router.post('/create-payment', auth, async (req, res) => {
  try {
    const { programId } = req.body;

    // Provjeri postoji li program
    const program = await Program.findById(programId);
    if (!program) {
      return res.status(404).json({ greška: 'Program ne postoji' });
    }

    // Kreiraj PayPal plaćanje
    const paymentData = {
      intent: 'sale',
      payer: {
        payment_method: 'paypal'
      },
      redirect_urls: {
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-success`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-cancel`
      },
      transactions: [{
        item_list: {
          items: [{
            name: program.title,
            sku: program._id.toString(),
            price: program.price.toString(),
            currency: 'USD',
            quantity: 1
          }]
        },
        amount: {
          currency: 'USD',
          total: program.price.toString()
        },
        description: program.description
      }]
    };

    paypal.payment.create(paymentData, (err, payment) => {
      if (err) {
        console.error('PayPal error:', err);
        return res.status(500).json({ greška: 'Greška pri kreiranju plaćanja' });
      }

      // Nađi PayPal redirect URL
      const approvalUrl = payment.links.find(link => link.rel === 'approval_url');
      
      res.json({
        paymentId: payment.id,
        redirectUrl: approvalUrl ? approvalUrl.href : null
      });
    });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

// ✅ KORISNIK - Potvrdi plaćanje (nakon što se vrati sa PayPala)
router.post('/execute-payment', auth, async (req, res) => {
  try {
    const { paymentId, payerId, programId } = req.body;

    // Provjeri postoji li program
    const program = await Program.findById(programId);
    if (!program) {
      return res.status(404).json({ greška: 'Program ne postoji' });
    }

    // Provjeri je li već kupio
    const existingPurchase = await Purchase.findOne({
      user: req.userId,
      program: programId,
      active: true
    });

    if (existingPurchase) {
      return res.status(400).json({ greška: 'Već si kupio ovaj program' });
    }

    // Potvrdi plaćanje na PayPalu
    paypal.payment.execute(paymentId, { payer_id: payerId }, async (err, payment) => {
      if (err) {
        console.error('PayPal execution error:', err);
        return res.status(500).json({ greška: 'Greška pri potvrdi plaćanja' });
      }

      // ✅ Plaćanje je uspješno - kreiraj kupnju
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + program.duration);

      const purchase = new Purchase({
        user: req.userId,
        program: programId,
        expiresAt
      });

      await purchase.save();

      res.json({
        poruka: 'Plaćanje uspješno! Program je otključan na 6 mjeseci.',
        purchase,
        expiresAt
      });
    });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

module.exports = router;