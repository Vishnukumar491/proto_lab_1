const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema({
  message: { type: String, required: true },
  binLocation: { type: String, default: "" },
  status: { type: String, default: "Pending" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Complaint", ComplaintSchema);