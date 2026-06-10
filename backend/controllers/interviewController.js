const { 
  getAI, 
  MODEL_NAME, 
  getMockQuestion, 
  getMockEvaluation 
} = require('../utils/ai');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');

// @desc    Start a new interview session
// @route   POST /api/interview/start
// @access  Private
const startInterview = async (req, res) => {
  try {
    const { role, jobDescription } = req.body;

    console.log("🔥 GEMINI_API_KEY in controller:", process.env.GEMINI_API_KEY ? "Present (Starts with " + process.env.GEMINI_API_KEY.substring(0, 5) + ")" : "MISSING");

    // Fetch the user's latest resume for context
    const latestResume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    const resumeContext = latestResume?.parsedText || '';

    let questions;

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'dummy_key') {
      const contextParts = [];
      if (resumeContext) contextParts.push(`Candidate's Resume:\n${resumeContext.substring(0, 3000)}`);
      if (jobDescription) contextParts.push(`Job Description:\n${jobDescription.substring(0, 2000)}`);

      const contextBlock = contextParts.length > 0
        ? `\n\nContext:\n${contextParts.join('\n\n')}`
        : '';

      const prompt = `You are an expert technical interviewer. Generate exactly 5 interview questions for a "${role}" position.${contextBlock}

Return a JSON array of objects, each with:
- "question": the interview question (string)
- "type": one of "technical", "behavioral", or "hr"

Make the questions specific, insightful, and tailored to the context provided. Return ONLY the raw JSON array.`;

      console.log(`🚀 Requesting Gemini AI for role: ${role}`);
      try {
        const ai = getAI();
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        
        const aiText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        let parsed = null;
        try {
          const jsonMatch = aiText.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          }
        } catch (err) {}

        if (parsed) {
          questions = parsed;
        } else {
          throw new Error("No JSON");
        }
      } catch (aiErr) {
        console.log("⚠️ AI Start failed, using mock questions");
        questions = [
          { question: getMockQuestion("intro"), type: "hr" },
          { question: getMockQuestion("technical"), type: "technical" },
          { question: getMockQuestion("technical"), type: "technical" },
          { question: getMockQuestion("technical"), type: "technical" },
          { question: getMockQuestion("hr"), type: "behavioral" }
        ];
      }
    } else {
      questions = [
        { question: `Can you walk me through your background and what draws you to the ${role} role?`, type: 'hr' },
        { question: `What are the core technical concepts you apply most as a ${role}?`, type: 'technical' },
        { question: 'Tell me about a challenging project you worked on and how you overcame obstacles.', type: 'behavioral' },
        { question: 'How do you stay current with rapidly changing technologies in your field?', type: 'technical' },
        { question: 'Where do you see yourself growing professionally in the next 2–3 years?', type: 'hr' },
      ];
    }

    const interview = await Interview.create({
      userId: req.user._id,
      role,
      jobDescription: jobDescription || '',
      resumeContext,
      questions,
      status: 'in-progress'
    });

    res.status(201).json(interview);
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Submit an answer for a text-based interview question
// @route   POST /api/interview/:interviewId/answer
// @access  Private
const submitAnswer = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { questionIndex, answer } = req.body;

    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    let feedback = 'Good answer, but could provide more specific examples.';
    let score = 7;

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'dummy_key') {
      const question = interview.questions[questionIndex]?.question || 'Unknown question';
      const prompt = `You are an interview coach. A candidate answered the following interview question.
Question: "${question}"
Answer: "${answer}"

Provide brief, constructive feedback (2-3 sentences) and a score out of 10. Return JSON: { "feedback": "...", "score": 8 }. Raw JSON only.`;

      try {
        const ai = getAI();
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        const aiText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        let parsed = null;
        try {
          const jsonMatch = aiText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          }
        } catch (err) {}

        if (parsed) {
          feedback = parsed.feedback;
          score = parsed.score;
        } else {
          throw new Error("Invalid AI response");
        }
      } catch (aiErr) {
        console.log("⚠️ AI Feedback failed, using defaults");
        feedback = "Great answer! You covered the key points well.";
        score = 8;
      }
    }

    interview.answers.push({ questionIndex, answer, feedback, score });
    await interview.save();
    res.status(200).json(interview);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get a single completed interview by ID (for results page)
// @route   GET /api/interview/:interviewId
// @access  Private
const getInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    res.status(200).json(interview);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Finalize a text-based interview and generate feedback
// @route   POST /api/interview/:interviewId/result
// @access  Private
const getResults = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const interview = await Interview.findById(interviewId);

    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    interview.status = 'completed';

    let finalEvaluation;
    
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'dummy_key') {
      try {
        const historyText = interview.questions.map((q, i) => {
          const ans = interview.answers.find(a => a.questionIndex === i);
          return `Interviewer: ${q.question}\nCandidate: ${ans ? ans.answer : 'No answer provided'}`;
        }).join('\n\n');

        const prompt = `You are an expert technical interview evaluator. Based on the following interview transcript, provide a final evaluation for the candidate.
        
Transcript:
${historyText}

CRITICAL INSTRUCTION: If the candidate provided "No answer provided" for all or most questions, or if their answers are extremely short and lack substance (e.g., just "I don't know" or "skip"), you MUST give an overallScore of 0 or a very low score (< 20). Do not be generous if the candidate did not participate.

Evaluate the candidate's performance dynamically based on the actual answers provided and return ONLY a JSON object with the following schema:
{
  "overallScore": number (0-100),
  "communication": number (0-10),
  "technical": number (0-10),
  "problemSolving": number (0-10),
  "confidence": number (0-10),
  "summary": string (a brief 2-3 sentence summary dynamically reflecting their specific performance),
  "recommendation": string ("Strong Hire", "Hire", "Hire with reservations", or "No Hire"),
  "strengths": [string],
  "weaknesses": [string],
  "improvements": [string]
}`;

        const ai = getAI();
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        
        const aiText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          finalEvaluation = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("Invalid JSON");
        }
      } catch (err) {
        console.log("⚠️ AI Final Evaluation failed, using mock");
        finalEvaluation = getMockEvaluation(interview.answers);
      }
    } else {
      finalEvaluation = getMockEvaluation(interview.answers);
    }

    interview.finalFeedback = {
      strengths: finalEvaluation.strengths || ['Clear communication'],
      weaknesses: finalEvaluation.weaknesses || ['Technical depth'],
      improvements: finalEvaluation.improvements || ['Practice more algorithms'],
      overallScore: finalEvaluation.overallScore ?? 85,
      communication: finalEvaluation.communication ?? 8,
      technical: finalEvaluation.technical ?? 7,
      problemSolving: finalEvaluation.problemSolving ?? 8,
      confidence: finalEvaluation.confidence ?? 8,
      summary: finalEvaluation.summary || "Good overall performance.",
      recommendation: finalEvaluation.recommendation || "Hire"
    };

    await interview.save();

    res.status(200).json(interview);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  startInterview,
  submitAnswer,
  getResults,
  getInterview
};
