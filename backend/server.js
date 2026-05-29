const programRoutes = require('./routes/programs');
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

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

app.get('/api/test', (req, res) => {
  res.json({ poruka: 'Backend radi!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server je pokrenut na http://localhost:${PORT}`);
});
app.use('/api/programs', programRoutes);