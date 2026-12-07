import express from "express";

const app = express();
const ADMIN_PASSWORD = "admin123";
const API_KEY = "live-9f8e7d6c5b4a3210";

app.get("/login", (req, res) => {
  if (req.query.password === ADMIN_PASSWORD) {
    res.send("Welcome, admin! Your key: " + API_KEY);
  } else {
    res.send("Wrong password");
  }
});

app.listen(3000);