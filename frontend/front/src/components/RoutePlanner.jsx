import { useState } from "react";
import api from "../services/api";

export default function RoutePlanner({ onRouteReady }) {
  const [loading, setLoading]     = useState(false);
  const [route, setRoute]         = useState(null);
  const [depotLat, setDepotLat]   = useState("11.0168");
  const [depotLng, setDepotLng]   = useState("76.9558");
  const [error, setError]         = useState("");

  // Use browser GPS for depot location
  const useMyLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDepotLat(pos.coords.latitude.toFixed(6));
        setDepotLng(pos.coords.longitude.toFixed(6));
      },
      () => alert("Could not get location")
    );
  };

  const optimize = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get(
        `/route-optimize?lat=${depotLat}&lng=${depotLng}`
      );
      setRoute(res.data);
      if (onRouteReady) onRouteReady(res.data.route);
    } catch (err) {
      setError("Failed to calculate route. Please try again.");
    }
    setLoading(false);
  };

  const clearRoute = () => {
    setRoute(null);
    if (onRouteReady) onRouteReady(null);
  };

  return (
    <div className="route-section">
      <h2>🚛 Garbage Truck Route Optimization</h2>
      <p className="section-desc">
        Automatically finds the shortest collection route for all bins above 70% capacity.
      </p>

      {/* Depot input */}
      <div className="route-inputs">
        <div className="input-group">
          <label>Depot Latitude</label>
          <input
            value={depotLat}
            onChange={(e) => setDepotLat(e.target.value)}
            placeholder="11.0168"
          />
        </div>
        <div className="input-group">
          <label>Depot Longitude</label>
          <input
            value={depotLng}
            onChange={(e) => setDepotLng(e.target.value)}
            placeholder="76.9558"
          />
        </div>
        <button className="btn-secondary" onClick={useMyLocation}>
          📍 Use My Location
        </button>
        <button className="btn-primary" onClick={optimize} disabled={loading}>
          {loading ? "Calculating..." : "Optimize Route"}
        </button>
        {route && (
          <button className="btn-outline" onClick={clearRoute}>
            Clear Route
          </button>
        )}
      </div>

      {error && <div className="auth-error">{error}</div>}

      {/* Results */}
      {route && (
        <div className="route-result">
          {route.route.length === 0 ? (
            <div className="route-empty">
              ✅ All bins are below 70% — no collection needed right now!
            </div>
          ) : (
            <>
              <div className="route-summary">
                <div className="route-summary-item">
                  <span className="summary-icon">🗑</span>
                  <span>{route.route.length} stops</span>
                </div>
                <div className="route-summary-item">
                  <span className="summary-icon">📏</span>
                  <span>~{route.totalDistance} km total</span>
                </div>
              </div>

              <div className="route-stops">
                {route.route.map((bin, idx) => (
                  <div key={bin._id} className="route-stop">
                    <div className="stop-num">{idx + 1}</div>
                    <div className="stop-info">
                      <strong>{bin.location}</strong>
                      <span>
                        🌱 {bin.organic}% · 🧴 {bin.plastic}% · 🔩 {bin.metal}%
                      </span>
                      {idx > 0 && (
                        <span className="stop-dist">
                          +{bin.distanceFromPrev} km from previous stop
                        </span>
                      )}
                    </div>
                    <div
                      className={`stop-status ${
                        Math.max(bin.organic, bin.plastic, bin.metal) > 80
                          ? "critical"
                          : "moderate"
                      }`}
                    >
                      {Math.max(bin.organic, bin.plastic, bin.metal) > 80
                        ? "Critical"
                        : "Moderate"}
                    </div>
                  </div>
                ))}
              </div>

              <p className="route-hint">
                💡 Switch to the Map tab to see this route visualised on the map.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}