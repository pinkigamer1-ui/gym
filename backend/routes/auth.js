const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerificationEmail = async (email, token) => {
  const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${token}`;
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'Gym App <no-reply@gym-app.local>',
    to: email,
    subject: 'Potvrdi svoju registraciju',
    html: `
      <p>Bok,</p>
      <p>Hvala ti na registraciji. Klikni na donju poveznicu kako bi potvrdio/la svoj email:</p>
      <p><a href="${verifyUrl}">Potvrdi email</a></p>
      <p>Ako link ne radi, kopiraj i zalijepi ovu adresu u preglednik:</p>
      <p>${verifyUrl}</p>
      <p>Gym App</p>
    `
  };

  const info = await transporter.sendMail(mailOptions);
  console.log('✅ Verification email sent to', email);
  console.log('   Verify URL:', verifyUrl);
  console.log('   Message ID:', info.messageId);
};

router.post('/register', async (req, res) => {
  try {
    const { email, password, confirmPassword, role } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ poruka: 'Lozinka i potvrda lozinke nisu iste.' });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ poruka: 'Korisnik već postoji' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');

    user = new User({
      email,
      password,
      role: role || 'user',
      verificationToken,
      isVerified: false
    });

    await user.save();

    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      poruka: 'Registracija uspješna! Provjeri svoj email za potvrdu.'
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ greška: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ poruka: 'Korisnik ne postoji' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ poruka: 'Molimo potvrdi svoj email prije prijave.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ poruka: 'Lozinka je pogrešna' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      poruka: 'Login uspješan!',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ poruka: 'Korisnik ne postoji' });
    }

    if (user.isVerified) {
      return res.status(400).json({ poruka: 'Email je već potvrđen.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    await user.save();

    await sendVerificationEmail(email, verificationToken);

    res.json({ poruka: 'Poslan je novi email za potvrdu. Provjeri svoj inbox.' });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });
    if (!user) {
      return res.status(400).json({ poruka: 'Nevažeći ili istekao token za potvrdu e-maila.' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ poruka: 'Email je potvrđen! Sada se možeš prijaviti.' });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json({
      poruka: 'Ovo je tvoj profil',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      }
    });
  } catch (err) {
    res.status(500).json({ greška: err.message });
  }
});

module.exports = router;