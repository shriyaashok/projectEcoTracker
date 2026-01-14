const Tesseract = require("tesseract.js");

exports.vehicleOCR = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No image uploaded" });
    }

    const imagePath = req.file.path;

    // OCR read text from image
    const result = await Tesseract.recognize(imagePath, "eng");
    const text = result.data.text;

    console.log("OCR RAW TEXT:\n", text);

    // ---------------------------
    // Extract fields using regex
    // ---------------------------

    // Year (example: 2019, 2020, or from date like 03-08-2022)
    let yearOfRegistration = "";
    const yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
    if (yearMatch) {
      yearOfRegistration = yearMatch[0];
    }

    // Press STD (look in table format: "CO 3.5" or "Press STD 3.5")
    let pressSTD = "";
    const pressMatch1 = text.match(/Press\s*STD\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?)/i);
    const pressMatch2 = text.match(/CO\s+([0-9]+(?:\.[0-9]+)?)/i);
    if (pressMatch1) {
      pressSTD = pressMatch1[1];
    } else if (pressMatch2) {
      pressSTD = pressMatch2[1];
    }

    // Measured Level (look for numbers after "Measured level" or in table)
    let measuredLevel = "";
    const measuredMatch1 = text.match(/Measured\s*[Ll]evel\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?)/i);
    const measuredMatch2 = text.match(/CO\s+[0-9]+(?:\.[0-9]+)?\s+([0-9]+(?:\.[0-9]+)?)/i);
    if (measuredMatch1) {
      measuredLevel = measuredMatch1[1];
    } else if (measuredMatch2) {
      measuredLevel = measuredMatch2[1];
    }

    return res.json({
      success: true,
      extracted: {
        yearOfRegistration,
        pressSTD,
        measuredLevel,
      },
      rawText: text,
    });
  } catch (err) {
    console.error("vehicleOCR error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "OCR failed",
    });
  }
};

exports.energyOCR = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No image uploaded" });
    }

    const imagePath = req.file.path;

    // OCR read text from image
    const result = await Tesseract.recognize(imagePath, "eng");
    const text = result.data.text;

    console.log("ENERGY OCR RAW TEXT:\n", text);

    // ---------------------------
    // Extract electricity consumption (kWh)
    // ---------------------------

    // Look for patterns like: "123 kWh", "Units: 456", "Consumption: 789 kWh"
    const kwhMatch = text.match(/(?:units?|consumption|kwh|total)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:kwh)?/i);
    const kwh = kwhMatch ? kwhMatch[1] : "";

    return res.json({
      success: true,
      extracted: {
        kwh,
        fuel_type: "electricity", // Always electricity for energy bills
      },
      rawText: text,
    });
  } catch (err) {
    console.error("energyOCR error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "OCR failed",
    });
  }
};