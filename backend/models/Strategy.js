const mongoose = require("mongoose");

const strategySchema = new mongoose.Schema(
  {
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analysis",
      required: true,
    },
    roleName: {
      type: String,
      required: true,
    },
    weeks: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    dailyHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 8,
    },
    content: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Strategy", strategySchema);