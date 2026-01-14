import React, { useState } from "react";
import { toast } from "react-toastify";
import { postLog, calcCO2 } from "../services/api";

export default function PlasticsForm({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const [plasticsData, setPlasticsData] = useState({
    number_of_items: "",
    item_type: "plastic_bottle",
  });

  const handlePreview = async () => {
    try {
      setLoading(true);
      const res = await calcCO2(userId, "plastics", plasticsData);
      toast.info(`👁️ Estimated CO₂: ${res.co2_estimate?.toFixed(2)} kg`);
    } catch {
      toast.error("Failed to preview CO₂");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!plasticsData.number_of_items || Number(plasticsData.number_of_items) <= 0) {
      toast.error("Number of items must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const res = await postLog(userId, "plastics", plasticsData);

      toast.success(
        `✅ Plastic Entry Added! CO₂: ${res.co2_estimate?.toFixed(2) || 0} kg`
      );

      setPlasticsData({
        number_of_items: "",
        item_type: "plastic_bottle",
      });

      onSuccess && onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to log plastic entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Number of Items</label>
        <input
          type="number"
          className="form-input"
          value={plasticsData.number_of_items}
          onChange={(e) =>
            setPlasticsData({ ...plasticsData, number_of_items: e.target.value })
          }
          placeholder="Enter number of items"
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Item Type</label>
        <select
          className="form-select"
          value={plasticsData.item_type}
          onChange={(e) =>
            setPlasticsData({ ...plasticsData, item_type: e.target.value })
          }
        >
          <option value="plastic_bottle">Plastic Bottle</option>
          <option value="plastic_bag">Plastic Bag</option>
          <option value="plastic_container">Plastic Container</option>
        </select>
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePreview}
          disabled={loading || !plasticsData.number_of_items}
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
