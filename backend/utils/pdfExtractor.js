const pdfParse = require("pdf-parse");

/**
 * Extracts text from a PDF buffer.
 * pdf-parse gives us raw text per page; we rejoin pages with clear breaks
 * and collapse excess whitespace while keeping paragraph breaks intact,
 * so formatting reads naturally instead of as one dense block.
 */
async function extractFromPdf(buffer) {
  const data = await pdfParse(buffer);

  const cleaned = data.text
    .split(/\n{2,}/) // paragraph breaks
    .map((block) =>
      block
        .replace(/[ \t]+/g, " ")
        .replace(/\s*\n\s*/g, " ")
        .trim()
    )
    .filter(Boolean)
    .join("\n\n");

  return {
    text: cleaned,
    meta: {
      pageCount: data.numpages,
      extractionMethod: "pdf-parse",
    },
  };
}

module.exports = { extractFromPdf };
