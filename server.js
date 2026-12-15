import express from "express";
import { review } from "./review.js";

const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static("public")); // serves public/index.html

const MAX_CHARS = 15000; // protects your API bill

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  const valid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
    );
  if (!valid) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  if (totalChars > MAX_CHARS) {
    return res.status(400).json({ error: "That conversation is too long. Please start a new one." });
  }

  try {
    const reply = await review(messages);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Running on http://localhost:${port}`));