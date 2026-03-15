import { useEffect, useState } from "react";
import api from "../services/api";
import BinMap from "../components/BinMap";
import WasteAnalytics from "../components/WasteAnalytics";
import RoutePlanner from "../components/RoutePlanner";
import { useAuth } from "../context/AuthContext";

export default function AuthorityDashboard() {
  const [bins, setBins]             = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activeTab, setActiveTab]   = useState("overview");
  const [routeBins, setRouteBins]   = useState(null);

  const { user } = useAuth();

  useEffect(() => {
    api.get("/bins").then((res) => setBins(res.data));
    api.get("/complaints").then((res) => setComplaints(res.data));

    const interval = setInterval(() => {
      api.get("/bins").then((res) => setBins(res.data));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const resolveComplaint = async (id) => {
    await api.patch(`/complaints/${id}`, { status: "Resolved" });
    setComplaints(
      complaints.map((c) => (c._id === id ? { ...c, status: "Resolved" } : c))
    );
  };

  const alertBins = bins.filter(
    (b) => b.organic > 80 || b.plastic > 80 || b.metal > 80
  );

  const pendingComplaints = complaints.filter((c) => c.status === "Pending");

  const tabs = [
    { id: "overview",   label: "📋 Overview" },
    { id: "map",        label: "🗺 Map" },
    { id: "route",      label: "🚛 Route" },
    { id: "analytics",  label: "📊 Analytics" },
    { id: "complaints", label: "📝 Complaints" }
  ];

  return (
    <div className="dashboard">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>🏛 Authority Dashboard</h1>
          <p>Welcome, {user?.name} · Waste Management Control Panel</p>
        </div>
        <div className="header-stats">
          <span className="stat-pill red">{alertBins.length} Critical</span>
          <span className="stat-pill yellow">
            {pendingComplaints.length} Pending
          </span>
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

      {/* ── Overview tab ─────────────────────────────── */}
      {activeTab === "overview" && (
        <div>
          <h2>⚠ Bins Needing Attention</h2>
          {alertBins.length === 0 ? (
            <div className="empty-state">
              ✅ All bins are within normal levels.
            </div>
          ) : (
            <div className="alert-grid">
              {alertBins.map((bin) => (
                <div key={bin._id} className="alert-card">
                  <div className="alert-header">
                    <span>⚠ {bin.location}</span>
                    <span className="badge-critical">FULL</span>
                  </div>
                  <div className="alert-fills">
                    {bin.organic > 80 && (
                      <span className="fill-chip red">🌱 Organic {bin.organic}%</span>
                    )}
                    {bin.plastic > 80 && (
                      <span className="fill-chip red">🧴 Plastic {bin.plastic}%</span>
                    )}
                    {bin.metal > 80 && (
                      <span className="fill-chip red">🔩 Metal {bin.metal}%</span>
                    )}
                  </div>
                  <button className="btn-notify">🔔 Notify Driver</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Map tab ──────────────────────────────────── */}
      {activeTab === "map" && (
        <div className="map-section">
          <BinMap bins={bins} routeBins={routeBins} />
        </div>
      )}

      {/* ── Route tab ────────────────────────────────── */}
      {activeTab === "route" && (
        <RoutePlanner
          onRouteReady={(r) => {
            setRouteBins(r);
          }}
        />
      )}

      {/* ── Analytics tab ────────────────────────────── */}
      {activeTab === "analytics" && <WasteAnalytics bins={bins} />}

      {/* ── Complaints tab ───────────────────────────── */}
      {activeTab === "complaints" && (
        <div>
          <h2>📝 Citizen Complaints</h2>
          {complaints.length === 0 ? (
            <div className="empty-state">No complaints filed yet.</div>
          ) : (
            <div className="complaints-list">
              {complaints.map((c) => (
                <div
                  key={c._id}
                  className={`complaint-card ${
                    c.status === "Resolved" ? "resolved" : ""
                  }`}
                >
                  <div className="complaint-body">
                    <p>{c.message}</p>
                    {c.binLocation && (
                      <span className="complaint-bin">📍 {c.binLocation}</span>
                    )}
                    <span className="complaint-time">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="complaint-actions">
                    <span
                      className={`status-badge ${
                        c.status === "Resolved" ? "resolved" : "pending"
                      }`}
                    >
                      {c.status}
                    </span>
                    {c.status !== "Resolved" && (
                      <button
                        className="btn-resolve"
                        onClick={() => resolveComplaint(c._id)}
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}