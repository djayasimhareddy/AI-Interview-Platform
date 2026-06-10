const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { GoogleGenAI } = require("@google/genai");

const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
    console.log("Testing with array of objects pattern...");
    const ai = getAI();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: [{ role: "user", parts: [{ text: "Respond with 'Pattern Works' if you receive this." }] }]
        });
        console.log("✅ Array Pattern Success:", response.text);
    } catch (err) {
        console.error("❌ Array Pattern Failed:", err.message);
    }

    console.log("\nTesting with string pattern...");
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: "Respond with 'String Pattern Works' if you receive this."
        });
        console.log("✅ String Pattern Success:", response.text);
    } catch (err) {
        console.error("❌ String Pattern Failed:", err.message);
    }
}

test();
