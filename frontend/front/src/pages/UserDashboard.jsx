import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BinCard from "../components/BinCard";
import BinMap from "../components/BinMap";
import WasteAnalytics from "../components/WasteAnalytics";

export default function UserDashboard() {
  const [bins, setBins]             = useState([]);
  const [activeTab, setActiveTab]   = useState("map");
  const [complaint, setComplaint]   = useState("");
  const [complaintBin, setComplaintBin] = useState("");
  const [submitted, setSubmitted]   = useState(false);
  const [submitError, setSubmitError] = useState("");

  const { user } = useAuth();

  const loadBins = async () => {
    try {
      const res = await api.get("/bins");
      setBins(res.data);
    } catch (err) {
      console.error("Failed to load bins:", err);
    }
  };

  useEffect(() => {
    loadBins();
    // Auto-refresh every 5 seconds (live ESP32 data)
    const interval = setInterval(loadBins, 5000);
    return () => clearInterval(interval);
  }, []);

  const submitComplaint = async () => {
    if (!complaint.trim()) return;
    setSubmitError("");
    try {
      await api.post("/complaints", {
        message: complaint,
        binLocation: complaintBin
      });
      setComplaint("");
      setComplaintBin("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setSubmitError("Failed to submit. Please try again.");
    }
  };

  const tabs = [
    { id: "map",       label: "🗺 Map" },
    { id: "bins",      label: "🗑 Bins" },
    { id: "analytics", label: "📊 Analytics" },
    { id: "report",    label: "📝 Report Issue" }
  ];

  return (
    <div className="dashboard">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>👤 User Dashboard</h1>
          <p>Welcome, {user?.name} · Bin data auto-refreshes every 5 seconds</p>
        </div>
        <div className="header-badge">
          <span className="live-dot" />
          LIVE
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Map tab ─────────────────────────────────── */}
      {activeTab === "map" && (
        <div className="map-section">
          <BinMap bins={bins} />
        </div>
      )}

      {/* ── Bins tab ────────────────────────────────── */}
      {activeTab === "bins" && (
        <div>
          {bins.length === 0 ? (
            <div className="empty-state">
              No bin data yet. Waiting for ESP32 to send data...
            </div>
          ) : (
            <div className="grid">
              {bins.map((bin) => (
                <BinCard key={bin._id} bin={bin} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Analytics tab ───────────────────────────── */}
      {activeTab === "analytics" && <WasteAnalytics bins={bins} />}

      {/* ── Report tab ──────────────────────────────── */}
      {activeTab === "report" && (
        <div className="complaint-section">
          <h2>📝 Report an Issue</h2>
          <p>Report an overflowing bin, missed collection, or any other concern.</p>

          <div className="complaint-form">
            <div className="form-group">
              <label>Select Bin Location (optional)</label>
              <select
                value={complaintBin}
                onChange={(e) => setComplaintBin(e.target.value)}
              >
                <option value="">— Choose a bin —</option>
                {bins.map((b) => (
                  <option key={b._id} value={b.location}>
                    {b.location}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Describe the Issue</label>
              <textarea
                placeholder="e.g. The bin on Main Street has been overflowing since morning..."
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                rows={4}
              />
            </div>

            {submitError && <div className="auth-error">{submitError}</div>}
            {submitted && (
              <div className="success-msg">
                ✅ Your report was submitted successfully!
              </div>
            )}

            <button
              className="btn-primary"
              onClick={submitComplaint}
              disabled={!complaint.trim()}
            >
              Submit Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}