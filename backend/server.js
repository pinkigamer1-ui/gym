const programRoutes = require('./routes/programs');
const paymentRoutes = require('./routes/payments');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI, {
  family: 4  
})
  .then(() => {
    console.log('✅ Uspješna konekcija na MongoDB!');
  })
  .catch((err) => {
    console.log('❌ Greška pri konekciji na MongoDB:', err.message);
  });

// ✅ CRON JOB - DODAJ OVO OVDJE!
const cron = require('node-cron');
const Purchase = require('./models/Purchase');

cron.schedule('0 0 * * *', async () => {
  try {
    console.log('🔄 Cron job pokrenut - provjera isteklih programa...');
    
    const now = new Date();
    const expiredPurchases = await Purchase.updateMany(
      {
        expiresAt: { $lt: now },
        active: true
      },
      {
        active: false
      }
    );

    if (expiredPurchases.modifiedCount > 0) {
      console.log(`✅ ${expiredPurchases.modifiedCount} programa je deaktivirano`);
    } else {
      console.log('ℹ️ Nema isteklih programa');
    }
  } catch (err) {
    console.error('❌ Cron job greška:', err);
  }
});

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

app.get('/api/test', (req, res) => {
  res.json({ poruka: 'Backend radi!' });
});

app.use('/api/programs', programRoutes);
app.use('/api/payments', paymentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server je pokrenut na http://localhost:${PORT}`);
});