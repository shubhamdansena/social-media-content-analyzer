require("dotenv").config();
const express = require("express");
const cors = require("cors");
const analyzeRoute = require("./routes/analyze");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "social-media-content-analyzer" });
});

app.use("/api/analyze", analyzeRoute);

// Fallback error handler (multer errors, unexpected crashes, etc.)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Something went wrong while processing your file.",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
