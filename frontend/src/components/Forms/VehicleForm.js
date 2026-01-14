import React, { useState } from "react";
import { toast } from "react-toastify";
import { postLog, calcCO2 } from "../services/api";

export default function VehicleForm({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const [vehicleData, setVehicleData] = useState({
    km: "",
    vehicle_type: "car",
    fuel_type: "petrol",
    year_of_registration: "",
    press_std: "",
    measured_level: "",
  });

  const handlePreview = async () => {
    try {
      setLoading(true);
      const res = await calcCO2(userId, "vehicle", vehicleData);
      toast.info(`👁️ Estimated CO₂: ${res.co2_estimate?.toFixed(2)} kg`);
    } catch {
      toast.error("Failed to preview CO₂");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!vehicleData.km || Number(vehicleData.km) <= 0) {
      toast.error("Distance must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const res = await postLog(userId, "vehicle", vehicleData);

      toast.success(
        `✅ Vehicle Entry Added! CO₂: ${res.co2_estimate?.toFixed(2) || 0} kg`
      );

      setVehicleData({
        km: "",
        vehicle_type: "car",
        fuel_type: "petrol",
        year_of_registration: "",
        press_std: "",
        measured_level: "",
      });

      onSuccess && onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to log vehicle entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Vehicle Type</label>
        <select
          className="form-select"
          value={vehicleData.vehicle_type}
          onChange={(e) =>
            setVehicleData({ ...vehicleData, vehicle_type: e.target.value })
          }
        >
          <option value="car">Car</option>
          <option value="motorcycle">Motorcycle</option>
          <option value="bus">Bus</option>
          <option value="truck">Truck</option>
        </select>
      </div>

      <div className="truck-details-grid">
        <div className="form-group">
          <label className="form-label">Fuel Type</label>
          <select
            className="form-select"
            value={vehicleData.fuel_type}
            onChange={(e) =>
              setVehicleData({ ...vehicleData, fuel_type: e.target.value })
            }
            required
          >
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="cng">CNG</option>
            <option value="electric">Electric</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Year of Registration</label>
          <input
            type="number"
            className="form-input"
            value={vehicleData.year_of_registration}
            onChange={(e) =>
              setVehicleData({
                ...vehicleData,
                year_of_registration: e.target.value,
              })
            }
            placeholder="Enter year (e.g., 2020)"
            min="1900"
            max={new Date().getFullYear()}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Petrol Test - Press STD</label>
          <input
            type="number"
            className="form-input"
            value={vehicleData.press_std}
            onChange={(e) =>
              setVehicleData({ ...vehicleData, press_std: e.target.value })
            }
            placeholder="Enter Press STD"
            min="0"
            step="0.1"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Petrol Test - Measured Level</label>
          <input
            type="number"
            className="form-input"
            value={vehicleData.measured_level}
            onChange={(e) =>
              setVehicleData({ ...vehicleData, measured_level: e.target.value })
            }
            placeholder="Enter Measured Level"
            min="0"
            step="0.1"
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Distance Travelled (km)</label>
        <input
          type="number"
          className="form-input"
          value={vehicleData.km}
          onChange={(e) =>
            setVehicleData({ ...vehicleData, km: e.target.value })
          }
          placeholder="Enter distance"
          min="0"
          step="0.1"
          required
        />
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePreview}
          disabled={loading || !vehicleData.km}
        >
          👁️ Preview CO₂
        </button>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Submitting..." : "Submit Entry"}
        </button>
      </div>
    </form>
  );
}
