# AI StudyMate — MERN + Groq AI

AI StudyMate helps students summarize notes, generate practice quizzes, chat with an AI tutor, and extract text from PDFs. Each account has its own saved notes.

## Tech stack
- Frontend: React + Vite + CSS + Axios
- Backend: Node.js + Express REST API
- Database: MongoDB + Mongoose
- AI: Groq API (server-side only)
- Authentication: JWT + bcrypt password hashing
- PDF extraction: pdf-parse + Multer in-memory uploads

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string
- Groq API key from https://console.groq.com/keys

## Run locally

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
```
On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

Set these values in `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai-studymate
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```
Then start the server:
```bash
npm run dev
```

### 2. Frontend
Open a second terminal from the project root:
```bash
cd client
npm install
npm run dev
```
Open the local URL Vite prints (usually http://localhost:5173).

## Features
- Register and sign in with email/password
- Passwords hashed with bcrypt; JWT-protected API routes
- Notes saved privately per user
- Upload a text-based PDF (max 8 MB), extract its text, then summarize, quiz, or chat about it
- AI notes summarizer, quiz generator, and study tutor powered by Groq
- Delete saved notes

## API endpoints
- `GET /api/health`
- `POST /api/auth/register` — `{ "name": "Student", "email": "student@example.com", "password": "at-least-8-chars" }`
- `POST /api/auth/login` — `{ "email": "student@example.com", "password": "..." }`
- `GET /api/auth/me` — requires `Authorization: Bearer <token>`
- `POST /api/pdf/extract` — multipart form-data field `pdf`, requires authentication
- `POST /api/ai/summarize` — `{ "text": "..." }`, requires authentication
- `POST /api/ai/quiz` — `{ "text": "...", "count": 5 }`, requires authentication
- `POST /api/ai/chat` — `{ "text": "...", "question": "..." }`, requires authentication
- `GET /api/notes`, `POST /api/notes`, `DELETE /api/notes/:id` — require authentication

## PDF limitations
The PDF extractor reads selectable text from PDFs. Scanned/image-only PDFs need OCR, which is not included. The app accepts PDFs up to 8 MB and loads up to 20,000 extracted characters into the study editor.

## Security and usage notes
- Groq has a free developer tier subject to changing model availability, rate limits, and usage policies; it is not unlimited or guaranteed to remain free. Check the current Groq console/docs for your account's limits.
- Keep `GROQ_API_KEY` and `JWT_SECRET` on the server. Never put them in Vite/client environment variables or commit `server/.env`.
- Use a strong, private `JWT_SECRET` for deployment. Configure `CLIENT_ORIGIN`, `MONGODB_URI`, and secrets in your hosting provider's environment settings.
- The browser stores the JWT in localStorage for this educational mini project. For a production app, consider secure httpOnly cookies, rate limiting, email verification, password reset, and stronger abuse controls.
- AI responses can be inaccurate; verify important study material.

## Deployment overview
- Live app: https://aistudymate-amber.vercel.app/
- Deploy the backend to Render or another Node host and set the server environment variables there.
- Deploy `client` to Vercel and set `VITE_API_URL` to the deployed backend URL plus `/api` (for example `https://your-api.example.com/api`).
- Set backend `CLIENT_ORIGIN` to your deployed frontend URL.
