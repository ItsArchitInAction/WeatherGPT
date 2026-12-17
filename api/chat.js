/* global process */
import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { question, context } = req.body ?? {};
  if (typeof question !== "string" || !question.trim() || question.length > 500) {
    return res.status(400).json({ error: "Invalid question" });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Weather data: ${JSON.stringify(context)}\n\nQuestion: ${question}`,
      config: {
        systemInstruction:
          "You are WeatherGPT. Answer using only the weather data provided. " +
          "Times are local to the location. If the data doesn't cover the question, say so. " +
          "Reply briefly in plain text, without Markdown.",
      },
    });

    if (!response.text) throw new Error("Empty response");
    res.status(200).json({ text: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err.message || err) });
  }
}
