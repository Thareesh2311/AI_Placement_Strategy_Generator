const express = require("express");
const multer = require("multer");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 0,
  },

  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (![".pdf", ".docx"].includes(extension)) {
      return callback(new Error("Please upload a PDF or DOCX file."));
    }

    callback(null, true);
  },
}).single("resume");

router.post("/upload", (req, res) => {
  upload(req, res, async (uploadError) => {
    if (uploadError) {
      const tooLarge = uploadError.code === "LIMIT_FILE_SIZE";

      return res.status(tooLarge ? 413 : 400).json({
        message: tooLarge
          ? "File is too large. Maximum size is 5 MB."
          : uploadError.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a resume to upload.",
      });
    }

    try {
      const extension = path.extname(req.file.originalname).toLowerCase();
      const buffer = req.file.buffer;
      let extractedText = "";

      if (extension === ".pdf") {
        // Basic signature check; the parser validates the PDF structure.
        const header = buffer.subarray(0, 1024).toString("latin1");

        if (!header.includes("%PDF-")) {
          return res.status(400).json({
            message: "This file does not appear to be a valid PDF.",
          });
        }

        const parser = new PDFParse({
          data: new Uint8Array(buffer),
        });

        try {
          const result = await parser.getText();

          // Use page text so page-number markers do not count as content.
          extractedText = result.pages
            .map((page) => page.text)
            .join("\n\n");
        } finally {
          await parser.destroy();
        }
      } else {
        // DOCX files are ZIP containers.
        if (buffer.subarray(0, 4).toString("hex") !== "504b0304") {
          return res.status(400).json({
            message: "This file does not appear to be a valid DOCX.",
          });
        }

        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value;
      }

      const text = extractedText
        .replace(/\r\n?/g, "\n")
        .replace(/\u0000/g, "")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (!text) {
        return res.status(422).json({
          message:
            "No readable text was found. Upload a text-based PDF or DOCX. Scanned PDFs need OCR, which is not included yet.",
        });
      }

      if (text.length > 100000) {
        return res.status(422).json({
          message: "This document is too long. Please upload only your resume.",
        });
      }

      return res.json({
        message: "Resume text extracted successfully.",
        fileName: req.file.originalname,
        fileSize: req.file.size,
        wordCount: text.split(/\s+/).length,
        text,
      });
    } catch (error) {
      // Avoid printing resume content to the server logs.
      console.error("Resume extraction failed:", error.name);

      return res.status(422).json({
        message:
          "Could not read this file. It may be damaged, password-protected, or unsupported. Try exporting it again as PDF or DOCX.",
      });
    }
  });
});

module.exports = router;