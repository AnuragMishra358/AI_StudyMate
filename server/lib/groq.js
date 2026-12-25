export async function generateWithGroq(prompt, { json = false } = {}) {
  const key = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

  if (!key) {
    const error = new Error("Missing GROQ_API_KEY. Add your Groq API key to server/.env.");
    error.status = 503;
    throw error;
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 2048,
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: "You are AI StudyMate, a careful, friendly tutor. Follow the user's requested output format." },
        { role: "user", content: prompt }
      ]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || "Groq API request failed. Check your key, model, and rate limits.";
    const error = new Error(message);
    error.status = response.status === 429 ? 429 : response.status === 401 ? 401 : 502;
    throw error;
  }

  const output = data?.choices?.[0]?.message?.content?.trim();
  if (!output) {
    const error = new Error("Groq returned an empty response. Please try again.");
    error.status = 502;
    throw error;
  }
  return output;
}
