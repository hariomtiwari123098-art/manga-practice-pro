
import { GoogleGenAI } from "@google/genai";
import { Difficulty } from "../types";

// Always initialize with process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper function to call the Gemini API with exponential backoff retry logic
 * for 429 (Rate Limit/Quota) and other transient errors.
 */
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      const errorMessage = error?.message || "";
      const isQuotaExhausted = errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('quota');
      const isServerError = error?.status >= 500 && error?.status <= 599;

      // If quota is exhausted, don't even retry, just throw so fallback kicks in immediately
      if (isQuotaExhausted) {
        throw error;
      }

      if (isServerError && attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const generateDailyPrompt = async (difficulty: Difficulty) => {
  try {
    return await callWithRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a creative drawing prompt for a ${difficulty} artist. 
        The goal is to build a habit. Keep it fun and quick.
        Return the output as a simple string without any formatting. 
        Example: "Draw a cozy coffee shop scene from your memory."`,
        config: {
          temperature: 0.9,
          topP: 0.95,
        }
      });
      return response.text?.trim() || "Draw something that makes you happy today.";
    });
  } catch (error) {
    console.error("Gemini API Quota/Error. Using local fallback.");
    const fallbacks = [
      "Draw a sunset using only your favorite colors.",
      "Sketch a small plant on your desk with unique leaf patterns.",
      "Draw a futuristic version of your favorite everyday object.",
      "Create a quick character sketch using only geometric shapes.",
      "Draw your breakfast from memory.",
      "Sketch a pair of shoes in your hallway."
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
};

export const getDrawingFeedback = async (prompt: string) => {
  try {
    return await callWithRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user just finished drawing based on the prompt: "${prompt}". 
        Give a short, motivational, 1-sentence compliment to celebrate their consistency. 
        Keep it warm and encouraging like a friendly mentor.`,
        config: {
          temperature: 1.0,
        }
      });
      return response.text?.trim() || "Incredible dedication! Every stroke makes you a better artist.";
    });
  } catch (error) {
    return "Amazing job keeping the streak alive! Your consistency is inspiring.";
  }
};
