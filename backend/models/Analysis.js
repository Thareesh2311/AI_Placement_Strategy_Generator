const mongoose = require("mongoose");
const { roles } = require("../utils/skillAnalysis");

const analysisSchema = new mongoose.Schema(
  {
    roleId: {
      type: String,
      required: true,
      enum: roles.map((role) => role.id),
    },

    roleName: {
      type: String,
      required: true,
    },

    requiredSkills: [String],
    detectedSkills: [String],
    matchedSkills: [String],
    missingSkills: [String],
    additionalSkills: [String],

    coveragePercentage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Analysis", analysisSchema);