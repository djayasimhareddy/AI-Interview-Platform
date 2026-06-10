const QUESTION_BANK = {
  intro: [
    "Tell me about yourself.",
    "Walk me through your background."
  ],

  technical: [
    "Explain your last project in detail.",
    "What is REST API?",
    "What is React state and props?",
    "How does Node.js event loop work?"
  ],

  intermediate: [
    "How would you optimize a slow API?",
    "What is database indexing?",
    "Explain authentication vs authorization."
  ],

  advanced: [
    "Design a scalable system for chat application.",
    "How would you handle millions of requests per second?"
  ],

  hr: [
    "Why should we hire you?",
    "What are your strengths and weaknesses?"
  ]
};

// detect stage automatically
function getStage(count, skills) {
  if (count < 2) return "intro";
  if (count < 5) return "technical";
  if (skills.length > 2) return "intermediate";
  if (count > 8) return "advanced";
  return "hr";
}

// pick smart question (avoid repetition)
function getNextQuestion(history, stage) {
  const asked = history.map(h => h.content);

  const pool = QUESTION_BANK[stage] || QUESTION_BANK.technical;

  const available = pool.filter(q => !asked.includes(q));

  if (available.length === 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }

  return available[Math.floor(Math.random() * available.length)];
}

module.exports = { getNextQuestion, getStage };