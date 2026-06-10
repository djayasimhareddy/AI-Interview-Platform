const MOCK_QUESTIONS = {
  intro: [
    "Could you start by telling me a little bit about yourself and your background?",
    "Walk me through your resume and highlight what you consider your most significant experience.",
    "What sparked your interest in this particular field?"
  ],
  projects: [
    "Tell me about a recent project you worked on that you are particularly proud of.",
    "What was the most challenging technical problem you faced in your last project, and how did you solve it?",
    "Describe a project where you had to learn a new technology quickly. How did you approach it?"
  ],
  technical: [
    "Can you explain the difference between a virtual DOM and the real DOM?",
    "How do you handle state management in large scale applications?",
    "What are the key differences between SQL and NoSQL databases?",
    "Can you explain the concept of microservices and their pros/cons?",
    "How do you optimize a web application for performance?",
    "Explain the concept of closures in JavaScript."
  ],
  problem_solving: [
    "How would you approach designing a scalable system for millions of users?",
    "If you discovered a critical bug in production right before a major release, what would be your steps to resolve it?",
    "Describe your approach to debugging a complex issue where you don't initially know the root cause.",
    "How do you prioritize your tasks when you have multiple tight deadlines?"
  ],
  hr: [
    "Why are you interested in this position?",
    "Where do you see yourself in five years?",
    "Tell me about a time you had a conflict with a teammate and how you resolved it.",
    "Why should we hire you over other candidates?",
    "Do you have any questions for us?"
  ]
};

const getMockGreeting = (role) => {
  return `Hi there! I'm your AI Interviewer. I've reviewed your background for the ${role || 'Software Engineer'} position. Let's get started with a quick introduction about yourself.`;
};

const getMockQuestion = (stage, history = [], skills = []) => {
  const pool = MOCK_QUESTIONS[stage] || MOCK_QUESTIONS.technical;
  
  // Exclude questions that have already been asked (found in history)
  let availableQuestions = pool.filter(q => {
    return !history.some(msg => msg.role === 'ai' && msg.content === q);
  });
  
  // If all questions in this stage have been asked, fallback to the full pool
  if (availableQuestions.length === 0) {
    availableQuestions = pool;
  }
  
  const randomIndex = Math.floor(Math.random() * availableQuestions.length);
  return availableQuestions[randomIndex];
};

const getMockEvaluation = (history) => {
  // Derive performance from history
  let userMessages = history.filter(m => m.role === 'user' || m.speaker === 'You');
  
  // Handle interview.answers format from text interview
  if (userMessages.length === 0 && history.length > 0 && history[0].answer !== undefined) {
    userMessages = history.map(h => ({ text: h.answer || "" }));
  }

  const validAnswers = userMessages.filter(m => (m.content || m.text || m.answer || "").trim().length > 0);

  if (validAnswers.length === 0) {
    return {
      overallScore: 0,
      communication: 0,
      technical: 0,
      problemSolving: 0,
      confidence: 0,
      summary: "The interview was closed immediately without any answers provided. No evaluation could be performed.",
      recommendation: "No Hire",
      strengths: ["None observed"],
      weaknesses: ["Interview was abandoned or closed too early"],
      improvements: ["Complete the interview by answering the questions"]
    };
  }

  const totalLength = validAnswers.reduce((sum, m) => sum + (m.content || m.text || m.answer || "").length, 0);
  const avgLength = validAnswers.length > 0 ? totalLength / validAnswers.length : 0;
  
  // Calculate base scores dynamically
  let baseScore = 40; 
  if (avgLength > 100) baseScore += 35; // Detailed answers
  else if (avgLength > 50) baseScore += 20;
  else if (avgLength > 20) baseScore += 10;
  
  const technicalKeywords = ["react", "node", "javascript", "python", "sql", "aws", "docker", "api", "system", "design"];
  const transcriptText = validAnswers.map(m => (m.content || m.text || m.answer || "").toLowerCase()).join(" ");
  const skillMatchCount = technicalKeywords.filter(k => transcriptText.includes(k)).length;
  
  const technicalScore = Math.min(10, 3 + skillMatchCount + (avgLength > 50 ? 2 : 0));
  const communicationScore = Math.min(10, 4 + (avgLength > 80 ? 4 : avgLength > 30 ? 2 : 0));
  const problemSolvingScore = Math.min(10, 3 + (avgLength > 120 ? 4 : avgLength > 40 ? 2 : 0));
  const confidenceScore = Math.min(10, 5 + (validAnswers.length > 3 ? 3 : 0));
  
  const overallScore = Math.min(98, Math.floor(baseScore + (skillMatchCount * 3) + (avgLength / 10)));

  return {
    overallScore,
    communication: communicationScore,
    technical: technicalScore,
    problemSolving: problemSolvingScore,
    confidence: confidenceScore,
    summary: avgLength > 100 
      ? "You provided very detailed and comprehensive answers. Your technical explanations were clear and showed depth, directly addressing the core of the questions." 
      : "You provided concise answers. While you touched on some points, expanding your answers with more specific, real-world examples using the STAR method would strengthen your overall performance.",
    recommendation: overallScore >= 80 ? "Strong Hire" : overallScore >= 60 ? "Hire" : "Hire with reservations",
    strengths: skillMatchCount > 3 
      ? ["Strong technical breadth", "Demonstrates specific tech stack knowledge", "Detailed communication"]
      : ["Provides direct answers", "Structured thinking", "Maintains professionalism"],
    weaknesses: avgLength < 60 
      ? ["Could provide more detailed examples", "Lacks quantifiable metrics in answers", "Answers are too brief"]
      : ["Could deepen specific architectural knowledge"],
    improvements: ["Practice the STAR method", "Incorporate more industry keywords", "Deepen system design concepts and provide deeper explanations"]
  };
};

const getMockResumeAnalysis = (text) => {
  const score = Math.floor(60 + Math.random() * 35);
  return {
    atsScore: score,
    strengths: ["Technical skills", "Experience history", "Clear layout"].sort(() => 0.5 - Math.random()).slice(0, 2),
    weaknesses: ["Quantifiable metrics", "Industry keywords"].sort(() => 0.5 - Math.random()).slice(0, 1),
    missingSkills: ["Docker", "Kubernetes", "TypeScript", "Next.js"].sort(() => 0.5 - Math.random()).slice(0, 3),
    improvements: ["Add percentages to achievements", "Include professional summary"]
  };
};

module.exports = {
  getMockGreeting,
  getMockQuestion,
  getMockEvaluation,
  getMockResumeAnalysis
};
