const express = require("express");
const router = express.Router();
const multer = require("multer");
const Tesseract = require("tesseract.js");

// ✅ store in RAM (no uploads folder needed)
const upload = multer({ storage: multer.memoryStorage() });

router.post("/vehicle", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({ success: false, error: "No image uploaded" });
    }

    const result = await Tesseract.recognize(req.file.buffer, "eng");
    const text = result.data.text || "";
    console.log("OCR TEXT:\n", text);

    const yearMatch = text.match(/(19|20)\d{2}/);

    // press std and measured level (works even if spacing is weird)
    const pressMatch = text.match(/Press\s*STD\s*[:\-]?\s*([\d.]+)/i);
    const measuredMatch = text.match(/Measured\s*Level\s*[:\-]?\s*([\d.]+)/i);

    return res.json({
      success: true,
      extracted: {
        yearOfRegistration: yearMatch ? yearMatch[0] : "",
        pressSTD: pressMatch ? pressMatch[1] : "",
        measuredLevel: measuredMatch ? measuredMatch[1] : "",
        rawText: text,
      },
    });
  } catch (err) {
    console.error("OCR ERROR:", err);
    return res.json({ success: false, error: "OCR failed in backend" });
  }
});

module.exports = router;
