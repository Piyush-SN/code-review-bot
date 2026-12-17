//fixed code generated with code-review chatbot
import express from "express";
import rateLimit from "express-rate-limit";

const app = express();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// Stop the server if no password is set (see note below)
if (!ADMIN_PASSWORD) {
  throw new Error("ADMIN_PASSWORD is not set");
}

app.use(express.urlencoded({ extended: false }));
app.use("/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }));

app.post("/login", (req, res) => {
  if (req.body?.password === ADMIN_PASSWORD) {
    res.send("Welcome, admin!");
  } else {
    res.send("Wrong password");
  }
});

app.listen(3000);