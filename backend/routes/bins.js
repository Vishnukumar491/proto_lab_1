const router = require("express").Router();
const Bin = require("../models/Bin");

// ─── HAVERSINE DISTANCE (km) ──────────────────────────────────────────────────
function haversine(lat1, lon1, lat2, lon2) {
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

// ─── GET ALL BINS ─────────────────────────────────────────────────────────────
router.get("/bins", async (req, res) => {
  try {
    const bins = await Bin.find().select("-history");
    res.json(bins);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET SINGLE BIN WITH HISTORY ─────────────────────────────────────────────
router.get("/bins/:id/history", async (req, res) => {
  try {
    const bin = await Bin.findById(req.params.id);
    if (!bin) return res.status(404).json({ error: "Bin not found" });
    res.json(bin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── ESP32 POST BIN DATA ──────────────────────────────────────────────────────
router.post("/bin-data", async (req, res) => {
  try {
    const { location, organic, plastic, metal, latitude, longitude } = req.body;

    let bin = await Bin.findOne({ location });

    if (bin) {
      bin.organic = organic;
      bin.plastic = plastic;
      bin.metal = metal;
      bin.updatedAt = new Date();
      // Push snapshot to history, keep last 48
      bin.history.push({ organic, plastic, metal, timestamp: new Date() });
      if (bin.history.length > 48) bin.history.shift();
      await bin.save();
    } else {
      bin = new Bin({
        location,
        organic,
        plastic,
        metal,
        latitude,
        longitude,
        history: [{ organic, plastic, metal }]
      });
      await bin.save();
    }

    res.json({ message: "Bin Updated", bin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── ROUTE OPTIMIZATION (Nearest Neighbour) ───────────────────────────────────
router.get("/route-optimize", async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const bins = await Bin.find().select("-history");

    // Only bins above 70% in any category
    const fullBins = bins.filter(
      (b) => b.organic > 70 || b.plastic > 70 || b.metal > 70
    );

    if (fullBins.length === 0) {
      return res.json({ route: [], totalDistance: "0.00" });
    }

    if (!lat || !lng) {
      return res.json({ route: fullBins, totalDistance: "0.00" });
    }

    let remaining = [...fullBins];
    let route = [];
    let curLat = parseFloat(lat);
    let curLng = parseFloat(lng);
    let totalDist = 0;

    while (remaining.length > 0) {
      let nearest = null;
      let nearestDist = Infinity;
      let nearestIdx = 0;

      remaining.forEach((b, i) => {
        const d = haversine(curLat, curLng, b.latitude, b.longitude);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = b;
          nearestIdx = i;
        }
      });

      totalDist += nearestDist;
      curLat = nearest.latitude;
      curLng = nearest.longitude;

      route.push({
        ...nearest.toObject(),
        distanceFromPrev: nearestDist.toFixed(2)
      });

      remaining.splice(nearestIdx, 1);
    }

    res.json({ route, totalDistance: totalDist.toFixed(2) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;