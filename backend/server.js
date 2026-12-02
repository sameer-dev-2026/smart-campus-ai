
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

async function startServer() {
  if (!process.env.GROQ_API_KEY) {
    console.error("GROQ_API_KEY is missing from your .env file.");
    process.exit(1);
  }

  // Load Groq's official SDK
  const { default: Groq } = await import("groq-sdk");

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    maxRetries: 2,
  });

  app.get("/", (req, res) => {
    res.send("Smart Campus AI backend is running!");
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;

      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
          error: "Please enter a message.",
        });
      }

      const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: [
          {
            role: "system",
            content:
              "You are Smart Campus AI, the helpful virtual assistant of GM University. Assist students, faculty, parents, and administrators politely. Give clear and useful campus-related guidance. Never invent official university policies, schedules, fees, marks, or student records. If verified information is unavailable, say so.",
          },
          {
            role: "user",
            content: message.trim(),
          },
        ],
      });

      const reply =
        completion.choices[0]?.message?.content ||
        "Sorry, I could not generate a response.";

      res.json({ reply });
    } catch (error) {
      console.error("Groq API error:", {
        status: error.status,
        message: error.message,
      });

      res.status(500).json({
        error: "The AI assistant is temporarily unavailable. Please try again.",
      });
    }
  });

  app.listen(PORT, () => {
    console.log(
      `Smart Campus AI backend running at http://localhost:${PORT}`
    );
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
