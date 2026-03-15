import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

export default function WasteAnalytics({ bins }) {
  const barRef   = useRef(null);
  const donutRef = useRef(null);
  const barChartRef   = useRef(null);
  const donutChartRef = useRef(null);

  useEffect(() => {
    if (!bins || bins.length === 0) return;

    // Destroy old chart instances before recreating
    if (barChartRef.current)   { barChartRef.current.destroy();   barChartRef.current = null; }
    if (donutChartRef.current) { donutChartRef.current.destroy(); donutChartRef.current = null; }

    const labels      = bins.map((b) => b.location);
    const organicData = bins.map((b) => b.organic);
    const plasticData = bins.map((b) => b.plastic);
    const metalData   = bins.map((b) => b.metal);

    // ── Bar Chart ─────────────────────────────────────────────
    barChartRef.current = new Chart(barRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Organic %",  data: organicData, backgroundColor: "#22c55e", borderRadius: 4 },
          { label: "Plastic %",  data: plasticData, backgroundColor: "#3b82f6", borderRadius: 4 },
          { label: "Metal %",    data: metalData,   backgroundColor: "#f59e0b", borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "#94a3b8", font: { size: 12 } } },
          title: {
            display: true,
            text: "Fill Level per Bin",
            color: "#e2e8f0",
            font: { size: 14 }
          }
        },
        scales: {
          x: {
            ticks: { color: "#94a3b8", font: { size: 11 } },
            grid:  { color: "#1e293b" }
          },
          y: {
            min: 0,
            max: 100,
            ticks: { color: "#94a3b8" },
            grid:  { color: "#1e293b" }
          }
        }
      }
    });

    // ── Donut Chart ───────────────────────────────────────────
    const avg = (arr) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    donutChartRef.current = new Chart(donutRef.current, {
      type: "doughnut",
      data: {
        labels: ["Organic", "Plastic", "Metal"],
        datasets: [
          {
            data: [avg(organicData), avg(plasticData), avg(metalData)],
            backgroundColor: ["#22c55e", "#3b82f6", "#f59e0b"],
            borderWidth: 0,
            hoverOffset: 8
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "#94a3b8" } },
          title: {
            display: true,
            text: "Average Waste Composition",
            color: "#e2e8f0",
            font: { size: 14 }
          }
        }
      }
    });

    return () => {
      if (barChartRef.current)   barChartRef.current.destroy();
      if (donutChartRef.current) donutChartRef.current.destroy();
    };
  }, [bins]);

  // ── Summary stats ─────────────────────────────────────────
  const alertCount = bins.filter(
    (b) => b.organic > 80 || b.plastic > 80 || b.metal > 80
  ).length;

  const avgFill =
    bins.length > 0
      ? Math.round(
          bins.map((b) => Math.max(b.organic, b.plastic, b.metal))
              .reduce((a, b) => a + b, 0) / bins.length
        )
      : 0;

  if (bins.length === 0) {
    return (
      <div className="analytics-section">
        <h2>📊 Waste Analytics</h2>
        <div className="empty-state">No bin data available yet. Waiting for ESP32 data...</div>
      </div>
    );
  }

  return (
    <div className="analytics-section">
      <h2>📊 Waste Analytics</h2>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-value">{bins.length}</div>
          <div className="stat-label">Total Bins</div>
        </div>
        <div className="stat-box">
          <div className="stat-value red-text">{alertCount}</div>
          <div className="stat-label">Critical Bins</div>
        </div>
        <div className="stat-box">
          <div className="stat-value yellow-text">{avgFill}%</div>
          <div className="stat-label">Avg Fill Level</div>
        </div>
        <div className="stat-box">
          <div className="stat-value green-text">{bins.length - alertCount}</div>
          <div className="stat-label">Bins OK</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-box">
          <canvas ref={barRef} />
        </div>
        <div className="chart-box">
          <canvas ref={donutRef} />
        </div>
      </div>
    </div>
  );
}