const { GoogleGenAI } = require("@google/genai");

// Centralized model name
const MODEL_NAME = "gemini-2.0-flash";

const { 
  getMockGreeting, 
  getMockQuestion, 
  getMockEvaluation, 
  getMockResumeAnalysis 
} = require("./mockAi");

const getAI = () => {
    // Retrieve API key and remove any surrounding quotes that might have been added accidentally
    let apiKey = process.env.GEMINI_API_KEY || '';
    apiKey = apiKey.replace(/^"|"$/g, '').trim();
    if (!apiKey) {
        console.warn('⚠️ GEMINI_API_KEY is missing or empty after trimming. Using dummy key.');
    }
    return new GoogleGenAI({ apiKey: apiKey || 'dummy_key' });
};

module.exports = { 
    getAI, 
    MODEL_NAME,
    getMockGreeting, 
    getMockQuestion, 
    getMockEvaluation, 
    getMockResumeAnalysis
};
