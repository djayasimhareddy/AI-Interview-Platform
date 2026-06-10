const { GoogleGenAI } = require("@google/genai");

// Helper to get a clean API key
const getApiKey = () => {
  let key = process.env.GEMINI_API_KEY || "";
  return key.replace(/^"|"$/g, "").trim();
};

const MODEL_NAME = "gemini-2.0-flash";
const ai = new GoogleGenAI({ apiKey: getApiKey() || "dummy_key" });

/**
 * Generic safe wrapper for Gemini content generation
 * @param {string} prompt - The prompt to send to Gemini
 * @param {function} fallbackFn - Fallback function to call on failure
 * @returns {Promise<string>} - The generated text or fallback result
 */
async function safeGenerateContent(prompt, fallbackFn) {
  try {
    const apiKey = getApiKey();
    if (!apiKey || apiKey === "dummy_key") {
      throw new Error("Invalid or missing GEMINI_API_KEY");
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    // The new SDK provides a .text property on the response
    const text = response.text;

    if (!text) throw new Error("Empty AI response");

    return text;
  } catch (err) {
    console.error("❌ SafeAI Error:", err.message || err);
    console.log("⚠️ Gemini failed → using fallback");
    
    if (typeof fallbackFn === "function") {
      return fallbackFn();
    }
    return "Error generating response. Please try again.";
  }
}

/**
 * Helper to generate and parse JSON from AI response
 * @param {string} prompt - The prompt (should request JSON)
 * @param {object|array} fallbackData - Data to return on failure
 * @returns {Promise<object|array>} - Parsed JSON or fallback
 */
async function safeGenerateJSON(prompt, fallbackData) {
  const text = await safeGenerateContent(prompt, () => null);
  if (!text) return fallbackData;

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("No JSON found in response");
  } catch (err) {
    console.warn("⚠️ JSON Parse failed, using fallback data");
    return fallbackData;
  }
}

module.exports = { safeGenerateContent, safeGenerateJSON };