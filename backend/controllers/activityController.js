// Controller for activity logging and analytics

const Activity = require('../models/Activity');
const calculator = require('../services/calculator');
const mongoose = require('mongoose');

/**
 * POST /api/log
 * Body: { userId, type, payload }
 */
exports.createLog = async (req, res) => {
  try {
    const { userId, type, payload } = req.body || {};

    if (!userId || !type || !payload) {
      return res.status(400).json({ error: 'Missing userId, type or payload' });
    }

    let co2 = 0;

    // ✅ VEHICLE (your AddEntry.jsx sends these fields)
    if (type === 'vehicle') {
      const {
        km,
        vehicle_type,
        fuel_type,
        year_of_registration,
        press_std,
        measured_level
      } = payload;

      if (!km || Number(km) <= 0) {
        return res.status(400).json({ error: 'km must be > 0' });
      }

      // Use the correct calculator function
      co2 = calculator.calcVehicleEmission(Number(km), vehicle_type, fuel_type);
    }

    // ✅ PLASTICS
    else if (type === 'plastics') {
      const { number_of_items, item_type } = payload;

      if (!number_of_items || Number(number_of_items) <= 0) {
        return res.status(400).json({ error: 'number_of_items must be > 0' });
      }

      co2 = calculator.calcPlasticsEmission(Number(number_of_items), item_type);
      console.log(`Plastics: ${number_of_items} ${item_type} = ${co2} kg CO2`);
    }

    // ✅ ENERGY TAB in AddEntry.jsx uses type = "heating"
    else if (type === 'heating') {
      const { kwh, fuel_type } = payload;

      if (!kwh || Number(kwh) <= 0) {
        return res.status(400).json({ error: 'kwh must be > 0' });
      }

      // heating_days optional → default 1
      const heating_days = payload.heating_days ? Number(payload.heating_days) : 1;

      co2 = calculator.calcHeatingEmission(Number(kwh), fuel_type, heating_days);
    }

    // ✅ TREES
    else if (type === 'trees') {
      const { number_of_trees, species } = payload;

      if (!number_of_trees || Number(number_of_trees) <= 0) {
        return res.status(400).json({ error: 'number_of_trees must be > 0' });
      }

      // trees are offsets (negative)
      co2 = -Math.abs(calculator.calcTreeOffset(Number(number_of_trees), species));
    }

    else {
      return res.status(400).json({ error: 'Unknown type' });
    }

    const entry = {
      userId: String(userId),
      type,
      data: payload,
      co2_estimate: Number(co2),
      timestamp: new Date()
    };

    console.log(`Saving entry: type=${type}, co2=${co2}, co2_estimate=${entry.co2_estimate}`);

    // Save to DB (if DB works)
    try {
      const saved = await Activity.create(entry);
      return res.json({ saved, co2_estimate: entry.co2_estimate });
    } catch (dbErr) {
      // DB not connected → still return result
      return res.json({
        saved: null,
        co2_estimate: entry.co2_estimate,
        warning: 'Could not save to DB'
      });
    }
  } catch (err) {
    console.error('createLog error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/calc
 * Body: { type, payload }
 */
exports.calculateOnly = async (req, res) => {
  try {
    const { type, payload } = req.body || {};
    if (!type || !payload) return res.status(400).json({ error: 'Missing type or payload' });

    let co2 = 0;

    if (type === 'vehicle') {
      const { km, vehicle_type, fuel_type } = payload;
      co2 = calculator.calcVehicleEmission(Number(km), vehicle_type, fuel_type);
    } else if (type === 'plastics') {
      const { number_of_items, item_type } = payload;
      co2 = calculator.calcPlasticsEmission(Number(number_of_items), item_type);
    } else if (type === 'heating') {
      const { kwh, fuel_type } = payload;
      const heating_days = payload.heating_days ? Number(payload.heating_days) : 1;
      co2 = calculator.calcHeatingEmission(Number(kwh), fuel_type, heating_days);
    } else if (type === 'trees') {
      const { number_of_trees, species } = payload;
      co2 = -Math.abs(calculator.calcTreeOffset(Number(number_of_trees), species));
    } else {
      return res.status(400).json({ error: 'Unknown type' });
    }

    return res.json({ co2_estimate: Number(co2) });
  } catch (err) {
    console.error('calculateOnly error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/analytics?userId=...
 */
exports.analytics = async (req, res) => {
  const { userId } = req.query || {};
  try {
    try {
      // Return individual entries instead of grouped by date
      const activities = await Activity.find(
        userId ? { userId: String(userId) } : {}
      ).sort({ timestamp: 1 });

      const chart = activities.map((activity) => ({
        date: activity.timestamp.toISOString().split('T')[0],
        co2: activity.co2_estimate,
        type: activity.type
      }));
      
      return res.json({ chart });
    } catch (dbErr) {
      return res.json({ chart: [], warning: 'DB unavailable' });
    }
  } catch (err) {
    console.error('analytics error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * DELETE /api/reset?userId=...
 * Reset all data for a user
 */
exports.resetData = async (req, res) => {
  const { userId } = req.query || {};
  try {
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }
    
    // Delete all activities for this user
    const result = await Activity.deleteMany({ userId: String(userId) });
    
    return res.json({ 
      success: true, 
      message: `Deleted ${result.deletedCount} entries`,
      deletedCount: result.deletedCount
    });
  } catch (err) {
    console.error('resetData error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/export?userId=... (stub)
 */
exports.exportData = async (req, res) => {
  return res.json({ message: "Export feature not implemented yet" });
};
