const express = require("express");
const axios = require("axios");
const path = require("path");
require("dotenv").config();

const app = express();
const API_KEY = process.env.APISPORTS_KEY;

// Serve static frontend files (your HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Default route → serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// API route to fetch live matches
app.get("/api/matches", async (req, res) => {
  try {
    const response = await axios.get("https://v3.football.api-sports.io/fixtures", {
      params: { live: "all" },
      headers: { "x-apisports-key": API_KEY }
    });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
