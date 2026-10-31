const express = require("express");
const Analysis = require("../models/Analysis");
const { roles, analyzeSkills } = require("../utils/skillAnalysis");

const router = express.Router();

router.get("/roles", (req, res) => {
  res.json({ roles });
});

router.post("/analyze", async (req, res) => {
  const { text, roleId } = req.body || {};

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      message: "Upload and extract your resume first.",
    });
  }

  if (text.length > 100000) {
    return res.status(400).json({
      message: "Resume text is too long.",
    });
  }

  const role = roles.find((item) => item.id === roleId);

  if (!role) {
    return res.status(400).json({
      message: "Please select a valid target role.",
    });
  }

  try {
    const result = analyzeSkills(text, role);
    const savedAnalysis = await Analysis.create(result);

    return res.status(201).json({
      message: "Skill analysis completed.",
      analysis: {
        ...result,
        analysisId: savedAnalysis._id.toString(),
      },
    });
  } catch (error) {
    console.error("Skill analysis failed:", error.name);

    return res.status(500).json({
      message: "Could not save the analysis. Check your database connection.",
    });
  }
});

module.exports = router;