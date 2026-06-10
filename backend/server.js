const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const http = require("http");
require('dotenv').config();
const { Server } = require("socket.io");
const { GoogleGenAI } = require("@google/genai");
const Interview = require("./models/Interview");
const { 
  getGreetingPrompt, 
  getNextQuestionPrompt, 
  getSkillExtractionPrompt, 
  getEvaluationPrompt 
} = require("./utils/aiPrompt");

console.log("📂 DOTENV SEARCHING AT:", path.join(__dirname, ".env"));
console.log("🔥 GEMINI KEY LOADED:", !!process.env.GEMINI_API_KEY);

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/interview", require("./routes/interviewRoutes"));
app.use("/api/resume", require("./routes/resumeRoutes"));
app.use("/api/challenges", require("./routes/challengeRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

app.get("/", (req, res) => {
  res.send("AI Interview Platform API is running");
});

// =====================
// 🔥 GEMINI SETUP FIXED
// =====================
const { 
  getAI, 
  MODEL_NAME,
  getMockGreeting, 
  getMockQuestion, 
  getMockEvaluation 
} = require("./utils/ai");
const ai = getAI();

// =====================
// SOCKET SERVER
// =====================
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const roomData = {};

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("join-room", async (roomId, userId) => {
    console.log(`🔥 JOIN EVENT - Room: ${roomId}, User: ${userId}`);
    
    if (!roomId) {
      console.error("❌ No roomId provided");
      return;
    }
    
    socket.join(roomId);
    console.log(`✅ Socket ${socket.id} joined room ${roomId}`);
    // Fetch interview details from DB
    let interview = null;
    try {
      interview = await Interview.findById(roomId);
    } catch (err) {
      console.error("Error fetching interview:", err);
    }

    if (!roomData[roomId]) {
      roomData[roomId] = {
        history: [],
        role: interview?.role || "Software Engineer",
        jobDescription: interview?.jobDescription || "",
        resumeContext: interview?.resumeContext || "",
        skillsMentioned: [],
        stage: "intro",
        questionCount: 0,
        isProcessing: false,
        greetingSent: false
      };
    }

    const ctx = roomData[roomId];

    // =====================
    // GREETING FIXED
    // =====================
    if (!ctx.greetingSent) {
      ctx.greetingSent = true;
      setTimeout(async () => {
        let greeting = "";
        try {
          const prompt = getGreetingPrompt(ctx.role, ctx.resumeContext);
          if (process.env.GEMINI_API_KEY) {
            const response = await ai.models.generateContent({
              model: MODEL_NAME,
              contents: [{ role: "user", parts: [{ text: prompt }] }]
            });
            greeting = response.candidates?.[0]?.content?.parts?.[0]?.text;
          }
          
          // fallback ALWAYS
          if (!greeting) {
            greeting = `Hello! I am your AI interviewer for the ${ctx.role} role. Please introduce yourself and tell me about your background.`;
          }
          
          ctx.history.push({ role: "ai", content: greeting });
          ctx.questionCount++; // Increment to signal that the first question (intro) has been asked
          io.to(roomId).emit("ai-message", {
            speaker: "AI Interviewer",
            text: greeting
          });
        } catch (err) {
          console.log("Greeting error:", err);
          const fallback = `Hello! I am your AI interviewer. Please introduce yourself and highlight your experience.`;
          io.to(roomId).emit("ai-message", {
            speaker: "AI Interviewer",
            text: fallback
          });
        }
      }, 1500);
    }

    // =====================
    // USER MESSAGE HANDLER FIXED
    // =====================
    socket.on("user-message", async (text) => {
      console.log(`📩 [Room ${roomId}] RECEIVED MESSAGE: "${text}"`);
      const ctx = roomData[roomId];
      if (!ctx || !text || text.trim().length < 2) {
        console.log(`⚠️ [Room ${roomId}] Message ignored: ${!ctx ? "No context" : "Too short"}`);
        return;
      }
      
      // Prevent overlapping responses
      if (ctx.isProcessing) {
        console.log(`⏳ [Room ${roomId}] AI is busy, skipping current message.`);
        return;
      }

      console.log(`🧠 [Room ${roomId}] Processing message...`);
      ctx.isProcessing = true;
      ctx.history.push({ role: "user", content: text });
      
      try {
        io.to(roomId).emit("ai-thinking");

        // 1. EXTRACT SKILLS LOCALLY
        const knownTechKeywords = ["react", "node", "express", "mongodb", "sql", "python", "java", "c++", "javascript", "typescript", "aws", "docker", "kubernetes", "api", "rest", "graphql", "agile", "git", "ci/cd"];
        const lowerText = text.toLowerCase();
        const newSkills = knownTechKeywords.filter(k => lowerText.includes(k));
        ctx.skillsMentioned = [...new Set([...ctx.skillsMentioned, ...newSkills])];
        
        console.log("🛠 DETECTED SKILLS:", ctx.skillsMentioned);

        // 2. MANAGE STAGE (Brain Logic)
        if (ctx.stage === "intro" && ctx.questionCount >= 1) {
          ctx.stage = "projects";
        } else if (ctx.stage === "projects" && ctx.questionCount >= 3) {
          ctx.stage = "technical";
        } else if (ctx.stage === "technical" && ctx.questionCount >= 6) {
          ctx.stage = "problem_solving";
        } else if (ctx.stage === "problem_solving" && ctx.questionCount >= 9) {
          ctx.stage = "hr";
        }

        // Detection of interview end intent
        const stopKeywords = ["no questions", "no thank you", "no thanks", "that is all", "that's all", "i'm done", "im done", "goodbye", "no i don't"];
        const isStopIntent = stopKeywords.some(k => lowerText.includes(k));

        if (ctx.questionCount > 15 || (ctx.stage === "hr" && isStopIntent)) {
            io.to(roomId).emit("ai-message", {
                speaker: "AI Interviewer",
                text: "Thank you for your time today. It was a pleasure speaking with you. I have all the information I need. Please click the 'Complete & Save' button below to finalize your session. Have a great day!"
            });
            ctx.isProcessing = false;
            return;
        }

        // 3. GENERATE NEXT QUESTION
        const historyText = ctx.history
          .map((m) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content}`)
          .join("\n");

        let aiText;
        try {
          if (!process.env.GEMINI_API_KEY) throw new Error("No API Key");
          const prompt = getNextQuestionPrompt(ctx.role, historyText, ctx.skillsMentioned, ctx.stage);
          
          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: [{ role: "user", parts: [{ text: prompt }] }]
          });
          aiText = response.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!aiText) throw new Error("Empty AI text");
        } catch (aiErr) {
          console.log(`⚠️ AI Question failed, using mock for stage: ${ctx.stage}`);
          aiText = getMockQuestion(ctx.stage, ctx.history, ctx.skillsMentioned);
        }

        ctx.history.push({ role: "ai", content: aiText });
        ctx.questionCount++; // Only increment after a successful AI question

        io.to(roomId).emit("ai-message", {
          speaker: "AI Interviewer",
          text: aiText
        });
      } catch (error) {
        console.error("AI ERROR:", error);
        io.to(roomId).emit("ai-message", {
          speaker: "AI Interviewer",
          text: "I encountered a small glitch. Could you repeat your last point?"
        });
      } finally {
        ctx.isProcessing = false; // Reset lock
      }
    });

    // =====================
    // FINISH INTERVIEW HANDLER (Aligned with Frontend)
    // =====================
    socket.on("finish-interview", async (interviewId) => {
      const ctx = roomData[roomId];
      if (!ctx) return;

      try {
        console.log("📊 Generating evaluation for interview:", interviewId);
        io.to(roomId).emit("ai-thinking", "Evaluating your performance...");

        const historyText = ctx.history
          .map((m) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content}`)
          .join("\n");

        const prompt = getEvaluationPrompt(historyText);

        let evaluation;
        try {
          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: [{ role: "user", parts: [{ text: prompt }] }]
          });
 
          const aiText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const jsonMatch = aiText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            evaluation = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("Invalid JSON");
          }
        } catch (err) {
          console.log("⚠️ AI Evaluation failed, using mock");
          evaluation = getMockEvaluation(ctx.history);
        }
        
        // SAVE TO DATABASE
        await Interview.findByIdAndUpdate(interviewId, {
            status: 'completed',
            transcript: ctx.history.map(m => ({ role: m.role, text: m.content })),
            finalFeedback: {
                overallScore: evaluation.overallScore ?? 0,
                communication: evaluation.communication ?? 0,
                technical: evaluation.technical ?? 0,
                problemSolving: evaluation.problemSolving ?? 0,
                confidence: evaluation.confidence ?? 0,
                summary: evaluation.summary || "No summary provided.",
                recommendation: evaluation.recommendation || "No recommendation provided",
                strengths: evaluation.strengths || ctx.skillsMentioned || [],
                weaknesses: evaluation.weaknesses || [],
                improvements: evaluation.improvements || []
            }
        });

        console.log("✅ Interview evaluation saved to DB");
        
        io.to(roomId).emit("interview-finished", { interviewId, evaluation });
        
        // Cleanup room
        delete roomData[roomId];
      } catch (err) {
        console.error("EVALUATION ERROR:", err);
        io.to(roomId).emit("ai-message", {
            speaker: "System",
            text: "Failed to generate evaluation. Please try again."
        });
      }
    });
  });
});

// =====================
// START SERVER
// =====================
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
