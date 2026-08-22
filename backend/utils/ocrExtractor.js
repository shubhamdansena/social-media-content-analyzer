const path = require("path");
const Tesseract = require("tesseract.js");

const TESSDATA_DIR = path.join(__dirname, "..", "tessdata");

/**
 * Runs OCR on an image buffer using Tesseract.js (pure JS, no native
 * binary dependency, works on free-tier hosts like Render).
 *
 * The English trained-data file ships inside tessdata/ so this never
 * makes an outbound call to a CDN at request time — faster, and it
 * keeps working on hosts with restricted egress.
 */
async function extractFromImage(buffer) {
  const {
    data: { text, confidence },
  } = await Tesseract.recognize(buffer, "eng", {
    langPath: TESSDATA_DIR,
    cachePath: TESSDATA_DIR,
    gzip: true,
    logger: () => {}, // silence per-tile progress logs in prod
  });

  const cleaned = text
    .split(/\n{2,}/)
    .map((block) => block.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");

  return {
    text: cleaned,
    meta: {
      ocrConfidence: Math.round(confidence),
      extractionMethod: "tesseract.js",
    },
  };
}

module.exports = { extractFromImage };
