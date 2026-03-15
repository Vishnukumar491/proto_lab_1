export default function BinCard({ bin }) {
  const getColor = (value) => {
    if (value > 80) return "red";
    if (value > 50) return "yellow";
    return "green";
  };

  const getStatusLabel = (value) => {
    if (value > 80) return "Critical";
    if (value > 50) return "Moderate";
    return "Normal";
  };

  const maxFill = Math.max(bin.organic, bin.plastic, bin.metal);
  const isAlert = maxFill > 80;

  const categories = [
    { label: "🌱 Organic", value: bin.organic },
    { label: "🧴 Plastic", value: bin.plastic },
    { label: "🔩 Metal",   value: bin.metal   }
  ];

  return (
    <div className={`card ${isAlert ? "card-alert" : ""}`}>
      <div className="card-header">
        <h3>{bin.location}</h3>
        {isAlert && <span className="badge-critical">⚠ Alert</span>}
      </div>

      {categories.map(({ label, value }) => (
        <div key={label} className="fill-row">
          <div className="fill-label">
            <span>{label}</span>
            <span className={`fill-status ${getColor(value)}-text`}>
              {getStatusLabel(value)} · {value}%
            </span>
          </div>
          <div className="progress">
            <div
              className={getColor(value)}
              style={{ width: `${value}%` }}
            />
          </div>
        </div>
      ))}

      <div className="card-footer">
        Updated: {new Date(bin.updatedAt).toLocaleTimeString()}
      </div>
    </div>
  );
}