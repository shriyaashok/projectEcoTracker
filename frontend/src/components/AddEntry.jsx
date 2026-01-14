/**
 * AddEntry Component with Tabs + Preview CO2 + Submit Entry
 * UI matches your EcoTracker design (like your screenshot)
 */

import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { postLog, calcCO2, getAnalytics } from "../services/api";

export default function AddEntry() {
  const navigate = useNavigate();

  // 🔐 Auth Guard
  useEffect(() => {
    const uid = localStorage.getItem("uid");
    if (!uid) navigate("/");
  }, [navigate]);

  const currentUserId = localStorage.getItem("uid");

  const [activeTab, setActiveTab] = useState("vehicle");
  const [loading, setLoading] = useState(false);

  // ✅ OCR image state (Vehicle)
  const [vehicleImage, setVehicleImage] = useState(null);

  // Quick History state
  const [recentEntries, setRecentEntries] = useState([]);

  // Vehicle form state (WITH ALL FIELDS AS YOUR IMAGE)
const [vehicleData, setVehicleData] = useState({
  km: "",
  year_of_registration: "",
  press_std: "",
  measured_level: "",
});

  // Plastics form state
  const [plasticsData, setPlasticsData] = useState({
    number_of_items: "",
    item_type: "plastic_bottle",
  });

  // Energy form state
  const [energyData, setEnergyData] = useState({
    kwh: "",
    fuel_type: "electricity",
  });

  // Trees form state
  const [treesData, setTreesData] = useState({
    species: "neem",
    number_of_trees: "",
  });

  // Tree species CO2 absorption rates (kg/year)
  const treeSpecies = {
    neem: { name: "Neem", co2: 30 },
    peepal: { name: "Peepal", co2: 28 },
    banyan: { name: "Banyan", co2: 21 },
    teak: { name: "Teak", co2: 18 },
  };

  // Load Quick History on mount
  useEffect(() => {
    loadQuickHistory();
    // eslint-disable-next-line
  }, []);

  const loadQuickHistory = async () => {
    try {
      const data = await getAnalytics(currentUserId);
      const recent = (data.chart || []).slice(-5).reverse();
      setRecentEntries(recent);
    } catch (err) {
      console.log("Quick history load failed:", err?.message);
    }
  };

  const handlePreviewCO2 = async (type, payload) => {
    try {
      setLoading(true);
      const result = await calcCO2(currentUserId, type, payload);
      toast.info(`👁️ Estimated CO₂: ${result.co2_estimate?.toFixed(2)} kg`, {
        position: "top-center",
      });
    } catch (err) {
      toast.error("Failed to calculate CO₂ preview");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Vehicle OCR function
  const handleVehicleOCR = async () => {
    if (!vehicleImage) {
      toast.error("Please upload emission test image first!");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("image", vehicleImage);

      const res = await fetch("http://localhost:5000/api/ocr/vehicle", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("OCR Response:", data);

      if (!data.success) {
        toast.error(data.error || "OCR failed");
        return;
      }

      // ✅ Auto-fill fields
      const extracted = data.extracted || {};
      console.log("Extracted data:", extracted);

      const newData = {
        ...vehicleData,
        year_of_registration: extracted.yearOfRegistration || vehicleData.year_of_registration,
        press_std: extracted.pressSTD || vehicleData.press_std,
        measured_level: extracted.measuredLevel || vehicleData.measured_level,
      };

      console.log("New vehicleData to set:", newData);
      setVehicleData(newData);

      toast.success("OCR Done ✅ Fields auto-filled!");
    } catch (err) {
      console.error(err);
      toast.error("OCR error. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (type, payload) => {
    try {
      setLoading(true);

      // 🔥 Basic validation
      if (type === "vehicle" && (!payload.km || payload.km <= 0)) {
        toast.error("Distance must be greater than 0");
        return;
      }
      if (
        type === "plastics" &&
        (!payload.number_of_items || payload.number_of_items <= 0)
      ) {
        toast.error("Number of items must be greater than 0");
        return;
      }
      if (type === "heating" && (!payload.kwh || payload.kwh <= 0)) {
        toast.error("Electricity units must be greater than 0");
        return;
      }
      if (
        type === "trees" &&
        (!payload.number_of_trees || payload.number_of_trees <= 0)
      ) {
        toast.error("Number of trees must be greater than 0");
        return;
      }

      const result = await postLog(currentUserId, type, payload);

      toast.success(
        `✅ Entry logged! CO₂: ${result.co2_estimate?.toFixed(2) || 0} kg`,
        { position: "bottom-right" }
      );

      // Refresh history
      loadQuickHistory();

      // Reset form
      if (type === "vehicle") {
        setVehicleData({
          km: "",
          vehicle_type: "car",
          fuel_type: "petrol",
          year_of_registration: "",
          press_std: "",
          measured_level: "",
        });
        setVehicleImage(null);
      }
      if (type === "plastics") {
        setPlasticsData({ number_of_items: "", item_type: "plastic_bottle" });
      }
      if (type === "heating") {
        setEnergyData({ kwh: "", fuel_type: "electricity" });
      }
      if (type === "trees") {
        setTreesData({ species: "neem", number_of_trees: "" });
      }
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to log entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="container">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              border: "none",
              background: "transparent",
              fontSize: "22px",
              cursor: "pointer",
              color: "#2E7D32",
            }}
            title="Back to Dashboard"
          >
            ←
          </button>

          <h1 className="page-header" style={{ margin: 0 }}>
            Add Entry
          </h1>
        </div>

        <div className="card">
          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === "vehicle" ? "active" : ""}`}
              onClick={() => setActiveTab("vehicle")}
            >
              🚗 Vehicles
            </button>

            <button
              className={`tab-btn ${activeTab === "plastics" ? "active" : ""}`}
              onClick={() => setActiveTab("plastics")}
            >
              ♻️ Plastics
            </button>

            <button
              className={`tab-btn ${activeTab === "energy" ? "active" : ""}`}
              onClick={() => setActiveTab("energy")}
            >
              🔥 Energy
            </button>

            <button
              className={`tab-btn ${activeTab === "trees" ? "active" : ""}`}
              onClick={() => setActiveTab("trees")}
            >
              🌳 Plantations
            </button>

            <button
              className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              📊 Quick History
            </button>
          </div>

          {/* ================= VEHICLE TAB ================= */}
          {activeTab === "vehicle" && (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      handleSubmit("vehicle", vehicleData);
    }}
  >
    {/* ✅ OCR Upload */}
    <div className="form-group">
      <label className="form-label">Upload Emission Test Image (OCR)</label>
      <input
        type="file"
        accept="image/*"
        className="form-input"
        onChange={(e) => setVehicleImage(e.target.files[0])}
      />
    </div>

    {/* ✅ Scan OCR Button */}
    <button
      type="button"
      className="btn btn-secondary"
      onClick={handleVehicleOCR}
      disabled={loading}
      style={{ marginBottom: "15px" }}
    >
      📸 Scan Emission Test (OCR)
    </button>

    {/* ✅ Auto-filled OCR Fields (Readonly) */}
    <div className="truck-details-grid">
      <div className="form-group">
        <label className="form-label">Year of Registration</label>
        <input
          type="text"
          className="form-input"
          value={vehicleData.year_of_registration}
          readOnly
        />
      </div>

      <div className="form-group">
        <label className="form-label">Press STD</label>
        <input
          type="text"
          className="form-input"
          value={vehicleData.press_std}
          readOnly
        />
      </div>

      <div className="form-group">
        <label className="form-label">Measured Level</label>
        <input
          type="text"
          className="form-input"
          value={vehicleData.measured_level}
          readOnly
        />
      </div>
    </div>

    {/* ✅ Only manual field = Distance */}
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
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Submitting..." : "Submit Entry"}
      </button>
    </div>
  </form>
)}


          {/* ================= PLASTICS TAB ================= */}
          {activeTab === "plastics" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("plastics", plasticsData);
              }}
            >
              <div className="form-group">
                <label className="form-label">Number of Items</label>
                <input
                  type="number"
                  className="form-input"
                  value={plasticsData.number_of_items}
                  onChange={(e) =>
                    setPlasticsData({
                      ...plasticsData,
                      number_of_items: e.target.value,
                    })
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
                  onClick={() => handlePreviewCO2("plastics", plasticsData)}
                  disabled={loading || !plasticsData.number_of_items}
                >
                  👁️ Preview CO₂
                </button>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Entry"}
                </button>
              </div>
            </form>
          )}

          {/* ================= ENERGY TAB ================= */}
          {activeTab === "energy" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("heating", energyData);
              }}
            >
              <div className="form-group">
                <label className="form-label">Fuel Type</label>
                <select className="form-select" value="Electricity" disabled>
                  <option>Electricity</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Electricity Units Consumed (kWh)</label>
                <input
                  type="number"
                  className="form-input"
                  value={energyData.kwh}
                  onChange={(e) => setEnergyData({ ...energyData, kwh: e.target.value })}
                  placeholder="Enter units consumed"
                  min="0"
                  step="0.1"
                  required
                />
              </div>

              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handlePreviewCO2("heating", energyData)}
                  disabled={loading || !energyData.kwh}
                >
                  👁️ Preview CO₂
                </button>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Entry"}
                </button>
              </div>
            </form>
          )}

          {/* ================= TREES TAB ================= */}
          {activeTab === "trees" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("trees", treesData);
              }}
            >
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
                  Avg CO₂ absorption: {treeSpecies[treesData.species].co2} kg per tree per
                  year
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Number of Trees</label>
                <input
                  type="number"
                  className="form-input"
                  value={treesData.number_of_trees}
                  onChange={(e) =>
                    setTreesData({ ...treesData, number_of_trees: e.target.value })
                  }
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
                  onClick={() => handlePreviewCO2("trees", treesData)}
                  disabled={loading || !treesData.number_of_trees}
                >
                  👁️ Preview CO₂
                </button>

                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? "Submitting..." : "🌳 Plant Trees"}
                </button>
              </div>
            </form>
          )}

          {/* ================= QUICK HISTORY TAB ================= */}
          {activeTab === "history" && (
            <div>
              <h3 className="mb-3">Recent Entries (Last 5)</h3>

              {recentEntries.length === 0 ? (
                <div className="fallback">
                  <p>No entries yet. Start logging to see your history!</p>
                </div>
              ) : (
                <table className="card" style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--light-gray)" }}>
                      <th style={{ padding: "0.75rem", textAlign: "left" }}>Date</th>
                      <th style={{ padding: "0.75rem", textAlign: "right" }}>CO₂ (kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEntries.map((entry, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid var(--light-gray)" }}>
                        <td style={{ padding: "0.75rem" }}>{entry.date}</td>
                        <td style={{ padding: "0.75rem", textAlign: "right" }}>
                          {entry.co2?.toFixed(2) || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
