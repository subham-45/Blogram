import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

export const AVAILABLE_AI_MODELS = [
  {
    id: "gemini-3.6-flash",
    name: "Gemini 3.6 Flash",
    description: "High speed, state-of-the-art accuracy (Default)",
    badge: "⚡ Recommended",
    isDefault: true,
  },
  {
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    description: "Next-gen hybrid reasoning model",
    badge: "🚀 Next-Gen",
  },
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    description: "High efficiency, ultra-fast latency",
    badge: "🪶 Fast",
  },
];

// Calculate estimated reading time for given text
export function calculateReadingTime(text) {
  if (!text) return "1 min read";
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

// Fallback heuristic generator when AI API is unavailable
function generateHeuristicFallback(title, body) {
  const cleanBody = (body || "").trim();
  const summary =
    cleanBody.length > 200
      ? cleanBody.substring(0, 197).trim() + "..."
      : cleanBody || title;

  const stopWords = new Set(["this", "that", "with", "from", "your", "have", "about", "what", "more", "will", "they", "their"]);
  const words = `${title} ${cleanBody}`
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  const frequency = {};
  for (const w of words) {
    frequency[w] = (frequency[w] || 0) + 1;
  }

  const topWords = Object.keys(frequency)
    .sort((a, b) => frequency[b] - frequency[a])
    .slice(0, 4)
    .map((w) => `#${w.charAt(0).toUpperCase() + w.slice(1)}`);

  const tags = topWords.length > 0 ? topWords : ["#Blog", "#Article", "#Technology"];

  return {
    summary,
    tags,
    readingTime: calculateReadingTime(body),
    modelUsed: "Rule-based Fallback",
  };
}

// Generate AI summary, contextual tags, and reading time using Gemini API
export async function generateSummaryAndTags({ title, body, modelName = "gemini-3.6-flash" }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const readingTime = calculateReadingTime(body);

  if (!apiKey || !body || body.trim().length < 20) {
    return generateHeuristicFallback(title, body);
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const responseSchema = {
    type: "OBJECT",
    properties: {
      summary: {
        type: "STRING",
        description: "A crisp, engaging 2-3 sentence overview of the article (max 60 words).",
      },
      tags: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "3 to 5 relevant contextual topic hashtags formatted like #Tag (e.g. #WebDev, #Cloud, #AI, #SystemDesign).",
      },
    },
    required: ["summary", "tags"],
  };

  const bodyExcerpt = body.length > 8000 ? body.substring(0, 8000) + "..." : body;

  const prompt = `You are an expert AI editor and taxonomist for a modern blogging platform.
Analyze the following blog post and generate:
1. summary: A concise, insightful 2-3 sentence summary that highlights the main takeaway.
2. tags: 3 to 5 highly relevant contextual hashtags (prefixed with '#', PascalCase, e.g. #ArtificialIntelligence, #JavaScript, #SystemDesign, #Security).

Article Title: "${title || "Untitled"}"

Article Content:
${bodyExcerpt}`;

  const modelsToTry = [modelName];
  if (!modelsToTry.includes("gemini-3.6-flash")) modelsToTry.push("gemini-3.6-flash");
  if (!modelsToTry.includes("gemini-3.5-flash")) modelsToTry.push("gemini-3.5-flash");

  for (const currentModel of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({
        model: currentModel,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.3,
        },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = JSON.parse(text);

      const formattedTags = Array.isArray(parsed.tags)
        ? parsed.tags.map((t) => (t.startsWith("#") ? t : `#${t}`))
        : ["#Blog"];

      return {
        summary: parsed.summary || generateHeuristicFallback(title, body).summary,
        tags: formattedTags,
        readingTime,
        modelUsed: currentModel,
      };
    } catch (err) {
      console.warn(`Gemini model "${currentModel}" attempt warning:`, err.message);
    }
  }

  return generateHeuristicFallback(title, body);
}
