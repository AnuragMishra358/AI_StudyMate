import { Router } from "express";
import mongoose from "mongoose";
import Note from "../models/Note.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: "MongoDB is not connected. Configure MONGODB_URI." });
    const notes = await Note.find({ userId: req.userId }).sort({ updatedAt: -1 }).limit(50);
    res.json({ notes });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: "MongoDB is not connected. Configure MONGODB_URI." });
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
    const sourceFileName = typeof req.body.sourceFileName === "string" ? req.body.sourceFileName.slice(0, 200) : "";
    if (!title || title.length > 120 || content.length < 10 || content.length > 20000) {
      return res.status(400).json({ message: "Add a title and content between 10 and 20,000 characters." });
    }
    const note = await Note.create({ userId: req.userId, title, content, sourceFileName });
    res.status(201).json({ note });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: "MongoDB is not connected. Configure MONGODB_URI." });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid note ID." });
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!note) return res.status(404).json({ message: "Note not found." });
    res.json({ message: "Note deleted." });
  } catch (error) { next(error); }
});

export default router;
