import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";

// ─── CUSTOM MARKER ICONS ──────────────────────────────────────────────────────
const makeIcon = (color) =>
  L.divIcon({
    html: `<div style="
      background:${color};
      width:30px;height:30px;
      border-radius:50%;
      border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
      display:flex;align-items:center;justify-content:center;
      font-size:14px;
    ">🗑</div>`,
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -18]
  });

const redIcon    = makeIcon("#ef4444");
const yellowIcon = makeIcon("#f59e0b");
const greenIcon  = makeIcon("#22c55e");

const userLocationIcon = L.divIcon({
  html: `<div style="
    background:#3b82f6;
    width:20px;height:20px;
    border-radius:50%;
    border:3px solid white;
    box-shadow:0 2px 10px rgba(59,130,246,0.6);
  "></div>`,
  className: "",
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const routeIcon = (num) =>
  L.divIcon({
    html: `<div style="
      background:#8b5cf6;
      width:32px;height:32px;
      border-radius:50%;
      border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
      display:flex;align-items:center;justify-content:center;
      color:white;font-weight:700;font-size:13px;
    ">${num}</div>`,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });

// ─── GET BIN ICON BY FILL LEVEL ───────────────────────────────────────────────
function getBinIcon(bin) {
  const max = Math.max(bin.organic, bin.plastic, bin.metal);
  if (max > 80) return redIcon;
  if (max > 50) return yellowIcon;
  return greenIcon;
}

// ─── HAVERSINE DISTANCE (km) ──────────────────────────────────────────────────
function distKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── FLY TO COMPONENT ─────────────────────────────────────────────────────────
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 16, { duration: 1.2 });
  }, [target]);
  return null;
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function BinMap({ bins, routeBins }) {
  const [userPos, setUserPos]     = useState(null);
  const [nearestBin, setNearestBin] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [locError, setLocError]   = useState("");

  const findNearest = () => {
    setLocError("");
    if (!navigator.geolocation) {
      setLocError("Geolocation not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserPos([latitude, longitude]);

        let closest = null;
        let minDist = Infinity;

        bins.forEach((b) => {
          const d = distKm(latitude, longitude, b.latitude, b.longitude);
          if (d < minDist) {
            minDist = d;
            closest = { ...b, dist: d };
          }
        });

        if (closest) {
          setNearestBin(closest);
          setFlyTarget([closest.latitude, closest.longitude]);
        }
      },
      () => setLocError("Unable to get your location.")
    );
  };

  return (
    <div className="map-wrapper">
      {/* Controls bar */}
      <div className="map-controls">
        <button className="map-btn" onClick={findNearest}>
          📍 Find Nearest Bin
        </button>
        {nearestBin && (
          <div className="nearest-info">
            <strong>{nearestBin.location}</strong>
            <span>{(nearestBin.dist * 1000).toFixed(0)} m away</span>
          </div>
        )}
        {locError && <span className="map-error">{locError}</span>}

        {/* Legend */}
        <div className="map-legend">
          <span className="legend-dot" style={{ background: "#22c55e" }} /> Normal
          <span className="legend-dot" style={{ background: "#f59e0b" }} /> Moderate
          <span className="legend-dot" style={{ background: "#ef4444" }} /> Critical
          {routeBins && <><span className="legend-dot" style={{ background: "#8b5cf6" }} /> Route</>}
        </div>
      </div>

      {/* Map */}
      <MapContainer
        center={[11.0168, 76.9558]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />

        {flyTarget && <FlyTo target={flyTarget} />}

        {/* User location marker */}
        {userPos && (
          <Marker position={userPos} icon={userLocationIcon}>
            <Popup>📍 You are here</Popup>
          </Marker>
        )}

        {/* Route bins (numbered purple markers) */}
        {routeBins &&
          routeBins.map((bin, idx) => (
            <Marker
              key={`route-${bin._id}`}
              position={[bin.latitude, bin.longitude]}
              icon={routeIcon(idx + 1)}
            >
              <Popup>
                <strong>Stop #{idx + 1}: {bin.location}</strong>
                <br />
                🌱 Organic: {bin.organic}%
                <br />
                🧴 Plastic: {bin.plastic}%
                <br />
                🔩 Metal: {bin.metal}%
                <br />
                {idx > 0 && `📏 ${bin.distanceFromPrev} km from previous stop`}
              </Popup>
            </Marker>
          ))}

        {/* All bins (color by fill level) */}
        {!routeBins &&
          bins.map((bin) => (
            <Marker
              key={bin._id}
              position={[bin.latitude, bin.longitude]}
              icon={getBinIcon(bin)}
            >
              <Popup>
                <strong>{bin.location}</strong>
                <br />
                🌱 Organic: {bin.organic}%
                <br />
                🧴 Plastic: {bin.plastic}%
                <br />
                🔩 Metal: {bin.metal}%
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}