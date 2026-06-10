const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { safeGenerateContent } = require("./safeAI");

async function testSafeAI() {
    console.log("Testing safeGenerateContent...");
    const prompt = "Say 'Hello from Safe AI'";
    const fallback = () => "Fallback triggered!";
    
    const result = await safeGenerateContent(prompt, fallback);
    console.log("Result:", result);
}

testSafeAI();
