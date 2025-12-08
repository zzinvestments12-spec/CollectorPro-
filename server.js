const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// --- DATABASE CONNECTION ---
// Connecting to your local MongoDB
mongoose.connect('mongodb://localhost:27017/collectorpro')
  .then(() => console.log(">>> SUCCESS: MongoDB Database Connected!"))
  .catch(err => console.log(">>> DATABASE ERROR:", err));

// --- DATA MODEL ---
const AssetSchema = new mongoose.Schema({
    type: String,
    name: String,
    sub: String,
    grade: String,
    val: Number,
    cost: Number,
    color: String,
    tag: String,
    dateAdded: { type: Date, default: Date.now }
});
const Asset = mongoose.model('Asset', AssetSchema);

// --- ROUTES ---

// 1. GET: Load Portfolio
app.get('/api/assets', async (req, res) => {
    try {
        const assets = await Asset.find().sort({ dateAdded: -1 });
        res.json(assets);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 2. POST: Save New Asset
app.post('/api/assets', async (req, res) => {
    try {
        const newAsset = new Asset(req.body);
        await newAsset.save();
        res.json(newAsset);
        console.log("Item Saved:", newAsset.name);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 3. POST: Mock Scan (AI Simulator)
app.post('/api/scan', (req, res) => {
    const { type } = req.body;
    // Simulate AI delay
    setTimeout(() => {
        let mockData = { name: "Mystery Item", sub: "Unknown", grade: "RAW", val: 0, cost: 0, color: '#333', tag: 'ITEM' };
        
        if(type === 'pokemon') mockData = { name: "Charizard", sub: "Base Set (Unlimited)", grade: "PSA 9", val: 1850, cost: 200, color: '#facc15', tag: 'POKE' };
        if(type === 'card') mockData = { name: "Michael Jordan", sub: "1986 Fleer Rookie", grade: "PSA 8", val: 5500, cost: 800, color: '#3b82f6', tag: 'SPORT' };
        if(type === 'wine') mockData = { name: "Screaming Eagle", sub: "Napa Valley 2018", grade: "MINT", val: 3200, cost: 1100, color: '#9f1239', tag: 'WINE' };
        if(type === 'art') mockData = { name: "Banksy Print", sub: "Girl with Balloon", grade: "COA", val: 45000, cost: 15000, color: '#db2777', tag: 'ART' };
        
        res.json(mockData);
    }, 1500); // 1.5 second delay
});

// Start Server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  