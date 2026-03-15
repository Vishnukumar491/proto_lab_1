// seed.js — Run this once to populate sample data
//
// COMMANDS:
//   node seed.js          → Insert sample data
//   node seed.js --clear  → Delete ALL data from database

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ─── CONNECT ──────────────────────────────────────────────────────────────────
mongoose
  .connect("mongodb://127.0.0.1:27017/smartwaste")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => { console.error("❌ Connection failed:", err); process.exit(1); });

// ─── SCHEMAS ──────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema({
  name:      String,
  email:     { type: String, unique: true },
  password:  String,
  role:      String,
  createdAt: { type: Date, default: Date.now }
});

const BinSchema = new mongoose.Schema({
  location:  String,
  latitude:  Number,
  longitude: Number,
  organic:   Number,
  plastic:   Number,
  metal:     Number,
  updatedAt: { type: Date, default: Date.now },
  history:   [{ organic: Number, plastic: Number, metal: Number, timestamp: Date }]
});

const ComplaintSchema = new mongoose.Schema({
  message:     String,
  binLocation: String,
  status:      { type: String, default: "Pending" },
  createdAt:   { type: Date, default: Date.now }
});

const User      = mongoose.model("User",      UserSchema);
const Bin       = mongoose.model("Bin",       BinSchema);
const Complaint = mongoose.model("Complaint", ComplaintSchema);

// ─── CLEAR FUNCTION ───────────────────────────────────────────────────────────
async function clearData() {
  try {
    const userCount      = await User.countDocuments();
    const binCount       = await Bin.countDocuments();
    const complaintCount = await Complaint.countDocuments();

    await User.deleteMany({});
    await Bin.deleteMany({});
    await Complaint.deleteMany({});

    console.log("\n🗑  All data cleared from database:");
    console.log(`   👤 Users deleted:      ${userCount}`);
    console.log(`   🗑  Bins deleted:       ${binCount}`);
    console.log(`   📝 Complaints deleted: ${complaintCount}`);
    console.log("\n✅ Database is now empty.\n");
  } catch (err) {
    console.error("❌ Clear failed:", err.message);
  } finally {
    mongoose.connection.close();
    console.log("🔌 Database connection closed.");
  }
}

// ─── SEED FUNCTION ────────────────────────────────────────────────────────────
async function seed() {
  try {
    // Clear existing data first
    await User.deleteMany({});
    await Bin.deleteMany({});
    await Complaint.deleteMany({});
    console.log("🗑  Cleared existing data");

    // ── USERS ─────────────────────────────────────────────────────────────────
    const hashedPassword = await bcrypt.hash("password123", 10);

    const users = await User.insertMany([
      {
        name:     "Admin Authority",
        email:    "admin@smartwaste.com",
        password: hashedPassword,
        role:     "authority"
      },
      {
        name:     "Vishnu Kumar",
        email:    "vishnu@gmail.com",
        password: hashedPassword,
        role:     "user"
      },
      {
        name:     "Priya Sharma",
        email:    "priya@gmail.com",
        password: hashedPassword,
        role:     "user"
      }
    ]);

    console.log("👤 Users created:");
    users.forEach((u) =>
      console.log(`   ${u.role === "authority" ? "🏛" : "👤"} ${u.name} — ${u.email} | password: password123`)
    );

    // ── BINS ──────────────────────────────────────────────────────────────────
    function makeHistory(organic, plastic, metal) {
      return Array.from({ length: 12 }, (_, i) => ({
        organic:   Math.max(0, organic  - Math.floor(Math.random() * 30)),
        plastic:   Math.max(0, plastic  - Math.floor(Math.random() * 30)),
        metal:     Math.max(0, metal    - Math.floor(Math.random() * 30)),
        timestamp: new Date(Date.now() - (12 - i) * 30 * 60 * 1000)
      }));
    }

    const bins = await Bin.insertMany([
      {
        location:  "RS Puram Market",
        latitude:  11.0060,
        longitude: 76.9567,
        organic:   92,
        plastic:   78,
        metal:     45,
        updatedAt: new Date(),
        history:   makeHistory(92, 78, 45)
      },
      {
        location:  "Gandhipuram Bus Stand",
        latitude:  11.0168,
        longitude: 76.9558,
        organic:   55,
        plastic:   88,
        metal:     30,
        updatedAt: new Date(),
        history:   makeHistory(55, 88, 30)
      },
      {
        location:  "Peelamedu Junction",
        latitude:  11.0274,
        longitude: 77.0035,
        organic:   20,
        plastic:   35,
        metal:     18,
        updatedAt: new Date(),
        history:   makeHistory(20, 35, 18)
      },
      {
        location:  "Saibaba Colony",
        latitude:  11.0233,
        longitude: 76.9601,
        organic:   85,
        plastic:   60,
        metal:     91,
        updatedAt: new Date(),
        history:   makeHistory(85, 60, 91)
      },
      {
        location:  "Singanallur Lake",
        latitude:  10.9974,
        longitude: 77.0186,
        organic:   40,
        plastic:   22,
        metal:     15,
        updatedAt: new Date(),
        history:   makeHistory(40, 22, 15)
      },
      {
        location:  "Town Hall Road",
        latitude:  11.0133,
        longitude: 76.9686,
        organic:   70,
        plastic:   83,
        metal:     55,
        updatedAt: new Date(),
        history:   makeHistory(70, 83, 55)
      },
      {
        location:  "Ukkadam Market",
        latitude:  10.9886,
        longitude: 76.9620,
        organic:   95,
        plastic:   91,
        metal:     80,
        updatedAt: new Date(),
        history:   makeHistory(95, 91, 80)
      },
      {
        location:  "Hopes College",
        latitude:  11.0214,
        longitude: 76.9452,
        organic:   30,
        plastic:   45,
        metal:     25,
        updatedAt: new Date(),
        history:   makeHistory(30, 45, 25)
      }
    ]);

    console.log("\n🗑  Bins created:");
    bins.forEach((b) => {
      const max    = Math.max(b.organic, b.plastic, b.metal);
      const status = max > 80 ? "🔴 CRITICAL" : max > 50 ? "🟡 MODERATE" : "🟢 NORMAL";
      console.log(`   ${status} — ${b.location} (O:${b.organic}% P:${b.plastic}% M:${b.metal}%)`);
    });

    // ── COMPLAINTS ────────────────────────────────────────────────────────────
    const complaints = await Complaint.insertMany([
      {
        message:     "The bin at RS Puram Market is overflowing and causing bad smell near the vegetable stalls.",
        binLocation: "RS Puram Market",
        status:      "Pending",
        createdAt:   new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        message:     "Garbage truck did not come for collection at Ukkadam Market for 3 days.",
        binLocation: "Ukkadam Market",
        status:      "Pending",
        createdAt:   new Date(Date.now() - 5 * 60 * 60 * 1000)
      },
      {
        message:     "Bin near Town Hall Road is damaged and plastic is spilling out.",
        binLocation: "Town Hall Road",
        status:      "Resolved",
        createdAt:   new Date(Date.now() - 24 * 60 * 60 * 1000)
      },
      {
        message:     "Saibaba Colony bin lid is broken. Needs replacement urgently.",
        binLocation: "Saibaba Colony",
        status:      "Pending",
        createdAt:   new Date(Date.now() - 1 * 60 * 60 * 1000)
      },
      {
        message:     "Need more bins near Peelamedu Junction as existing one fills up quickly.",
        binLocation: "Peelamedu Junction",
        status:      "Pending",
        createdAt:   new Date(Date.now() - 30 * 60 * 1000)
      }
    ]);

    console.log("\n📝 Complaints created:");
    complaints.forEach((c) =>
      console.log(`   ${c.status === "Resolved" ? "✅" : "⏳"} [${c.status}] ${c.message.substring(0, 60)}...`)
    );

    // ── SUMMARY ───────────────────────────────────────────────────────────────
    console.log("\n────────────────────────────────────────────");
    console.log("✅ Seed complete! Summary:");
    console.log(`   👤 Users:      ${users.length}`);
    console.log(`   🗑  Bins:       ${bins.length}`);
    console.log(`   📝 Complaints: ${complaints.length}`);
    console.log("\n🔑 Login credentials:");
    console.log("   Authority → admin@smartwaste.com  / password123");
    console.log("   User      → vishnu@gmail.com      / password123");
    console.log("────────────────────────────────────────────\n");

  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    mongoose.connection.close();
    console.log("🔌 Database connection closed.");
  }
}

// ─── ENTRY POINT — checks for --clear flag ────────────────────────────────────
const args = process.argv.slice(2);

if (args.includes("--clear")) {
  console.log("⚠️  Clearing all data...\n");
  clearData();
} else {
  console.log("🌱 Seeding database...\n");
  seed();
}