const express = require('express');
const dotenv = require('dotenv')
const mongoose = require('mongoose');
const cors = require('cors');
const { z } = require('zod');
dotenv.config()

const app = express();
const PORT = 3000;


app.use(cors());
app.use(express.json());


mongoose.connect(process.env.Mongodb_url)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB error:', err));


const urlSchema = new mongoose.Schema({
  originalUrl: String,
  shortCode: { type: String, unique: true },
  clicks: { type: Number, default: 0 }
});

const Url = mongoose.model('Url', urlSchema);


const urlValidation = z.object({
  url: z.string().url('Please provide a valid URL')
});


const generateCode = () => {
  return Math.random().toString(36).substring(2, 8);
};




app.post('/shorten', async (req, res) => {
  try {
    const { url } = urlValidation.parse(req.body);
    
    
    let shortCode;
    do {
      shortCode = generateCode();
    } while (await Url.findOne({ shortCode }));

    
    const urlDoc = await Url.create({
      originalUrl: url,
      shortCode
    });

    res.json({
      shortUrl: `http://localhost:${PORT}/${shortCode}`,
      shortCode
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});


app.get('/:shortCode', async (req, res) => {
  try {
    const urlDoc = await Url.findOne({ shortCode: req.params.shortCode });
    
    if (!urlDoc) {
      return res.status(404).json({ error: 'URL not found' });
    }

   
    urlDoc.clicks++;
    await urlDoc.save();
    
    res.redirect(urlDoc.originalUrl);

  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});


app.get('/stats/:shortCode', async (req, res) => {
  try {
    const urlDoc = await Url.findOne({ shortCode: req.params.shortCode });
    
    if (!urlDoc) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({
      originalUrl: urlDoc.originalUrl,
      shortCode: urlDoc.shortCode,
      clicks: urlDoc.clicks
    });

  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});