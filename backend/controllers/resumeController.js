const fs = require("fs");
const pdfParse = require("pdf-parse");
const Resume = require("../models/Resume");
const { getAI, MODEL_NAME, getMockResumeAnalysis } = require("../utils/ai");

// ===============================
// UPLOAD RESUME
// ===============================
const uploadResume = async (req, res) => {
  try {
    console.log("📂 Starting resume upload and analysis...");

    // CHECK FILE
    if (!req.file) {
      console.log("❌ No file found in request");
      return res.status(400).json({ message: "No file uploaded" });
    }

    // CHECK USER
    if (!req.user || !req.user.id) {
      console.log("❌ Unauthorized access attempt");
      return res.status(401).json({ message: "Unauthorized user" });
    }

    console.log(`📄 Analyzing file: ${req.file.originalname}`);

    // READ PDF
    const dataBuffer = fs.readFileSync(req.file.path);

    // PARSE PDF
    let resumeText = "";
    try {
      const data = await pdfParse(dataBuffer);
      resumeText = data.text || "";
      console.log(`✅ PDF parsed successfully (${resumeText.length} characters)`);
    } catch (pdfErr) {
      console.error("❌ PDF Parsing failed:", pdfErr.message);
      throw new Error("Failed to extract text from PDF. Please ensure it's a valid document.");
    }

    // DELETE TEMP FILE
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    let analysisResult;

    // ===============================
    // GEMINI AI ANALYSIS
    // ===============================
    if (
      process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== "dummy_key"
    ) {
      console.log("🤖 Requesting Gemini AI analysis...");
      try {
        const ai = getAI();
        const prompt = `
You are an expert ATS (Applicant Tracking System) resume analyzer and senior tech recruiter. Analyze the following resume text deeply and provide a highly realistic, dynamic, and descriptive evaluation in JSON format.

Resume Text:
${resumeText.substring(0, 8000)}

Provide detailed and specific feedback, avoiding generic advice. The strengths, weaknesses, missing skills, and improvements should be descriptive (1-2 sentences each) and directly reference the candidate's specific experience and technologies.

Return ONLY valid JSON with this exact structure (do not include markdown block formatting outside the JSON):
{
  "atsScore": number (0-100),
  "strengths": ["detailed strength 1", "detailed strength 2", ...],
  "weaknesses": ["detailed weakness 1", "detailed weakness 2", ...],
  "missingSkills": ["specific skill 1", "specific skill 2", ...],
  "improvements": ["actionable improvement 1", "actionable improvement 2", ...]
}
        `;

        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        });

        const aiText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        console.log("🤖 RAW AI RESPONSE:", aiText);

        let parsed = null;
        try {
          const jsonMatch = aiText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
            console.log("✅ AI Analysis parsed successfully");
          }
        } catch (parseErr) {
          console.error("❌ JSON parse error:", parseErr.message);
        }

        if (parsed) {
          analysisResult = parsed;
        } else {
          console.log("⚠️ AI did not return JSON, using mock fallback");
          analysisResult = getMockResumeAnalysis(resumeText);
        }
      } catch (aiError) {
        console.log("⚠️ AI Analysis failed, using mock analysis:", aiError.message);
        analysisResult = getMockResumeAnalysis(resumeText);
      }
    } else {
      console.log("ℹ️ No Gemini API Key found. Using demo/fallback analysis.");
    }

    // ===============================
    // FALLBACK / DEMO DATA
    // ===============================
    if (!analysisResult) {
      analysisResult = {
        atsScore: 78,
        strengths: [
          "The resume demonstrates a strong foundational structure with clear contact information and distinct sections.",
          "Good emphasis on technical skills, explicitly calling out primary programming languages and frameworks.",
          "Professional experience includes some relevant software engineering internships or roles."
        ],
        weaknesses: [
          "Experience bullet points are somewhat generic and lack quantifiable metrics (e.g., how much performance improved, how many users impacted).",
          "Missing key modern DevOps and cloud deployment skills that are standard for full-stack developers.",
          "The summary statement is absent or lacks a compelling narrative about your career objectives and unique value proposition."
        ],
        missingSkills: ["Docker/Kubernetes containerization", "Cloud Infrastructure (AWS/GCP/Azure)", "CI/CD Pipeline configuration"],
        improvements: [
          "Rewrite your experience bullets using the STAR method (Situation, Task, Action, Result) and include specific numbers (e.g., 'Reduced load time by 30%').",
          "Include a professional summary at the top to quickly highlight your years of experience and core competencies.",
          "Add links to your live projects or GitHub repositories to provide tangible proof of your coding abilities."
        ],
      };
    }

    // ===============================
    // SAVE TO DB
    // ===============================
    const savedResume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      atsScore: analysisResult.atsScore,
      strengths: analysisResult.strengths,
      weaknesses: analysisResult.weaknesses,
      missingSkills: analysisResult.missingSkills,
      improvements: analysisResult.improvements,
      parsedTextLength: resumeText.length,
      parsedText: resumeText.substring(0, 10000),
    });

    console.log("💾 Resume analysis saved to database");
    return res.status(201).json(savedResume);
  } catch (error) {
    console.error("❌ Final upload error:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({
      message: error.message || "Server error during analysis",
    });
  }
};

// ===============================
// GET ALL RESUMES
// ===============================
const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(resumes);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch resumes",
      error: error.message,
    });
  }
};

// ===============================
// GET LATEST RESUME
// ===============================
const getLatestResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({ message: "No resume found" });
    }

    res.json(resume);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch latest resume",
      error: error.message,
    });
  }
};

module.exports = {
  uploadResume,
  getResumes,
  getLatestResume,
};