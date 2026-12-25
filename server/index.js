import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import aiRoutes from "./routes/ai.js";
import noteRoutes from "./routes/notes.js";
import authRoutes from "./routes/auth.js";
import pdfRoutes from "./routes/pdf.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "AI StudyMate" }));
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/pdf", pdfRoutes);

app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "PDF must be 8 MB or smaller." : "Could not upload this PDF." });
  }
  if (err.message === "Upload a PDF file only.") return res.status(400).json({ message: err.message });
  res.status(err.status || 500).json({ message: err.status ? err.message : "Unexpected server error." });
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("MongoDB connected");
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);
      console.log("Authentication and saved notes require MongoDB.");
    }
  }
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}
start();
