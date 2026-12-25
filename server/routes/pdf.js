import { Router } from "express";
import multer from "multer";
import pdfParse from "pdf-parse";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === "application/pdf" && file.originalname.toLowerCase().endsWith(".pdf");
    cb(isPdf ? null : new Error("Upload a PDF file only."), isPdf);
  }
});

router.post("/extract", requireAuth, upload.single("pdf"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a PDF file to upload." });
    const parsed = await pdfParse(req.file.buffer);
    const content = (parsed.text || "").replace(/\u0000/g, "").trim();
    if (content.length < 10) return res.status(422).json({ message: "No readable text found. This may be a scanned PDF; OCR is not included." });
    if (content.length > 20000) {
      return res.json({ fileName: req.file.originalname, content: content.slice(0, 20000), truncated: true, pages: parsed.numpages });
    }
    res.json({ fileName: req.file.originalname, content, truncated: false, pages: parsed.numpages });
  } catch (error) {
    if (error instanceof multer.MulterError) return res.status(400).json({ message: error.code === "LIMIT_FILE_SIZE" ? "PDF must be 8 MB or smaller." : "Could not upload this PDF." });
    if (error.message === "Upload a PDF file only.") return res.status(400).json({ message: error.message });
    if (error.status) return res.status(error.status).json({ message: error.message });
    return res.status(422).json({ message: "Could not read this PDF. Try another text-based PDF." });
  }
});

export default router;
