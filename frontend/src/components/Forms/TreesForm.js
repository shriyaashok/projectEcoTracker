import React, { useState } from "react";
import { toast } from "react-toastify";
import { postLog, calcCO2 } from "../services/api";

export default function TreesForm({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const [treesData, setTreesData] = useState({
    species: "neem",
    number_of_trees: "",
  });

  const treeSpecies = {
    neem: { name: "Neem", co2: 30 },
    peepal: { name: "Peepal", co2: 28 },
    banyan: { name: "Banyan", co2: 21 },
    teak: { name: "Teak", co2: 18 },
  };

  const handlePreview = async () => {
    try {
      setLoading(true);
      const res = await calcCO2(userId, "trees", treesData);
      toast.info(`👁️ Estimated CO₂ Offset: ${res.co2_estimate?.toFixed(2)} kg`);
    } catch {
      toast.error("Failed to preview CO₂");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!treesData.number_of_trees || Number(treesData.number_of_trees) <= 0) {
      toast.error("Number of trees must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const res = await postLog(userId, "trees", treesData);

      toast.success(
        `✅ Trees Logged! Offset: ${res.co2_estimate?.toFixed(2) || 0} kg`
      );

      setTreesData({
        species: "neem",
        number_of_trees: "",
      });

      onSuccess && onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to log trees entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Tree Species</label>
        <select
          className="form-select"
          value={treesData.species}
          onChange={(e) => setTreesData({ ...treesData, species: e.target.value })}
          required
        >
          <option value="neem">Neem</option>
          <option value="peepal">Peepal</option>
          <option value="banyan">Banyan</option>
          <option value="teak">Teak</option>
        </select>

        <small className="text-green">
          Avg CO₂ absorption: {treeSpecies[treesData.species].co2} kg per tree per year
        </small>
      </div>

      <div className="form-group">
        <label className="form-label">Number of Trees</label>
        <input
          type="number"
          className="form-input"
          value={treesData.number_of_trees}
          onChange={(e) => setTreesData({ ...treesData, number_of_trees: e.target.value })}
          placeholder="Enter number of trees"
          min="1"
          step="1"
          required
        />
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePreview}
          disabled={loading || !treesData.number_of_trees}
        >
          👁️ Preview CO₂
        </button>

        <button type="submit" className="btn btn-success" disabled={loading}>
          {loading ? "Submitting..." : "🌳 Plant Trees"}
        </button>
      </div>
    </form>
  );
}
