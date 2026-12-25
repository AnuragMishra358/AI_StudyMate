import { Router } from "express";
import { generateWithGroq } from "../lib/groq.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function validateText(text) {
  return typeof text === "string" && text.trim().length >= 10 && text.length <= 20000;
}

router.post("/summarize", async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!validateText(text)) return res.status(400).json({ message: "Provide notes between 10 and 20,000 characters." });
    const prompt = `Summarize these notes in simple student-friendly language. Return a short summary, 3–8 key points, and important terms with definitions. Do not invent facts.\n\nNOTES:\n${text}`;
    res.json({ summary: await generateWithGroq(prompt) });
  } catch (error) { if (error.status) return res.status(error.status).json({ message: error.message }); next(error); }
});

router.post("/quiz", async (req, res, next) => {
  try {
    const { text, count = 5 } = req.body;
    if (!validateText(text)) return res.status(400).json({ message: "Provide notes between 10 and 20,000 characters." });
    const safeCount = Math.min(10, Math.max(1, Number.parseInt(count, 10) || 5));
    const prompt = `Create exactly ${safeCount} multiple-choice questions based only on these notes. Return valid JSON with this shape: {"questions":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"..."}]}. answerIndex must be 0–3. Four options per question. No markdown fences.\n\nNOTES:\n${text}`;
    const raw = await generateWithGroq(prompt, { json: true });
    let quiz;
    try { quiz = JSON.parse(raw); } catch { return res.status(502).json({ message: "The AI returned an invalid quiz format. Please try again." }); }
    if (!Array.isArray(quiz.questions) || !quiz.questions.length) return res.status(502).json({ message: "No quiz questions were generated. Please try again." });
    res.json({ questions: quiz.questions.slice(0, safeCount) });
  } catch (error) { if (error.status) return res.status(error.status).json({ message: error.message }); next(error); }
});

router.post("/chat", async (req, res, next) => {
  try {
    const { text, question } = req.body;
    if (!validateText(text)) return res.status(400).json({ message: "Provide notes between 10 and 20,000 characters." });
    if (typeof question !== "string" || !question.trim() || question.length > 2000) return res.status(400).json({ message: "Enter a question under 2,000 characters." });
    const prompt = `Explain concepts simply and use examples when helpful. Use the student's notes as the main context. If the answer is not in the notes, say so before giving general knowledge.\n\nSTUDENT NOTES:\n${text}\n\nQUESTION:\n${question}`;
    res.json({ answer: await generateWithGroq(prompt) });
  } catch (error) { if (error.status) return res.status(error.status).json({ message: error.message }); next(error); }
});

export default router;
