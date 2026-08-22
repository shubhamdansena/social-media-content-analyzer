const express = require("express");
const multer = require("multer");
const router = express.Router();

const { extractFromPdf } = require("../utils/pdfExtractor");
const { extractFromImage } = require("../utils/ocrExtractor");
const { analyzeContent } = require("../utils/contentAnalyzer");
const { getLlmSuggestions } = require("../utils/llmSuggestions");

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(
        new Error(
          `Unsupported file type "${file.mimetype}". Upload a PDF, PNG, JPG, or WEBP.`
        )
      );
    }
    cb(null, true);
  },
});

router.post("/", (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file was uploaded." });
    }

    try {
      let extraction;
      if (req.file.mimetype === "application/pdf") {
        extraction = await extractFromPdf(req.file.buffer);
      } else {
        extraction = await extractFromImage(req.file.buffer);
      }

      if (!extraction.text || !extraction.text.trim()) {
        return res.status(422).json({
          error:
            "No readable text was found in this file. Try a clearer scan or a text-based PDF.",
        });
      }

      const analysis = analyzeContent(extraction.text);

      let llm = null;
      if (process.env.GROQ_API_KEY) {
        try {
          llm = await getLlmSuggestions(extraction.text, analysis);
        } catch (llmErr) {
          console.warn("LLM suggestion step skipped:", llmErr.message);
        }
      }

      res.json({
        filename: req.file.originalname,
        sourceType: req.file.mimetype === "application/pdf" ? "pdf" : "image",
        text: extraction.text,
        meta: extraction.meta || {},
        analysis,
        llmSuggestions: llm,
      });
    } catch (processingErr) {
      console.error("Processing error:", processingErr);
      res.status(500).json({
        error:
          "We couldn't process that file. It may be corrupted, password-protected, or an unsupported scan format.",
      });
    }
  });
});

module.exports = router;
