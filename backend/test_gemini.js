const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { GoogleGenAI } = require("@google/genai");

async function test() {
    console.log("Checking GEMINI_API_KEY...");
    if (!process.env.GEMINI_API_KEY) {
        console.error("❌ GEMINI_API_KEY is missing in .env!");
        process.exit(1);
    }
    
    console.log("Key found. Testing Gemini connectivity...");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    try {
        console.log("🚀 Requesting Gemini AI with model 'gemini-3-flash-preview'...");
        const result = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: "Hello, are you working?"
        });
        
        console.log("✅ Success! Gemini responded:");
        console.log(result.text);
    } catch (error) {
        console.error("❌ Gemini API Error:", error.message);
    }
}

test();
