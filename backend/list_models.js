const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function list() {
    try {
        console.log("Listing available models...");
        const response = await ai.models.list();
        for await (const model of response) {
            if (model.name.includes("flash")) {
                console.log(`- ${model.name}`);
            }
        }
    } catch (err) {
        console.error("❌ Failed to list models:", err.message);
    }
}

list();
