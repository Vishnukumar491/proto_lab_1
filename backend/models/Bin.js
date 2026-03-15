const mongoose = require("mongoose");

const BinSchema = new mongoose.Schema({
  location: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  organic: { type: Number, default: 0 },
  plastic: { type: Number, default: 0 },
  metal: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
  history: [
    {
      organic: Number,
      plastic: Number,
      metal: Number,
      timestamp: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model("Bin", BinSchema);