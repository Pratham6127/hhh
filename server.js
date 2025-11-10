// ------------------ IMPORTS ------------------
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

// ------------------ DATABASE SETUP ------------------
const db = new sqlite3.Database("./eventify.db", (err) => {
  if (err) console.error("❌ Database connection error:", err.message);
  else console.log("✅ Connected to SQLite database.");
});

// Create bookings table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eventTitle TEXT,
    userEmail TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// ------------------ SERVE FRONTEND ------------------
app.use(express.static(path.join(__dirname))); // serves login.html, main.html, CSS, JS

// ------------------ API ROUTES ------------------

// Book an event
app.post("/api/book", (req, res) => {
  const { eventTitle, userEmail } = req.body;
  if (!eventTitle || !userEmail) {
    return res.status(400).json({ success: false, message: "Missing data" });
  }

  const stmt = db.prepare("INSERT INTO bookings (eventTitle, userEmail) VALUES (?, ?)");
  stmt.run(eventTitle, userEmail, (err) => {
    if (err) {
      console.error("Error inserting booking:", err.message);
      res.status(500).json({ success: false, message: "Database error" });
    } else {
      res.json({ success: true, message: "Booking saved successfully!" });
    }
  });
  stmt.finalize();
});

// Get user bookings
app.get("/api/bookings", (req, res) => {
  const { userEmail } = req.query;
  db.all("SELECT * FROM bookings WHERE userEmail = ?", [userEmail], (err, rows) => {
    if (err) {
      console.error("Error fetching bookings:", err.message);
      res.status(500).json({ success: false });
    } else {
      res.json(rows);
    }
  });
});

// ------------------ START SERVER ------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://127.0.0.1:${PORT}`));
