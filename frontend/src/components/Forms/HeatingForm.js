import React, { useState } from "react";
import { toast } from "react-toastify";
import { postLog, calcCO2 } from "../services/api";

export default function HeatingForm({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const [energyData, setEnergyData] = useState({
    kwh: "",
    fuel_type: "electricity",
  });

  const handlePreview = async () => {
    try {
      setLoading(true);
      const res = await calcCO2(userId, "heating", energyData);
      toast.info(`👁️ Estimated CO₂: ${res.co2_estimate?.toFixed(2)} kg`);
    } catch {
      toast.error("Failed to preview CO₂");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!energyData.kwh || Number(energyData.kwh) <= 0) {
      toast.error("Electricity units must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const res = await postLog(userId, "heating", energyData);

      toast.success(
        `✅ Energy Entry Added! CO₂: ${res.co2_estimate?.toFixed(2) || 0} kg`
      );

      setEnergyData({
        kwh: "",
        fuel_type: "electricity",
      });

      onSuccess && onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to log energy entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Electricity Units Consumed (kWh)</label>
        <input
          type="number"
          className="form-input"
          value={energyData.kwh}
          onChange={(e) => setEnergyData({ ...energyData, kwh: e.target.value })}
          placeholder="Enter kWh"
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
          disabled={loading || !energyData.kwh}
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
