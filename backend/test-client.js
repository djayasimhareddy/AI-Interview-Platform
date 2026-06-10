const { io } = require('socket.io-client');

const socket = io('http://localhost:5000');
const roomId = 'test-room-' + Date.now();
const userId = 'test-user-123';
let qCount = 0;

console.log('Connecting to server...');

socket.on('connect', () => {
  console.log('Connected! Joining room...');
  socket.emit('join-room', roomId, userId);
});

socket.on('ai-message', (msg) => {
  console.log(`\n[AI]: ${msg.text}`);
  
  if (msg.speaker === 'AI Interviewer') {
    if (msg.text.includes('Thank you for your time today')) {
      console.log('Interview completed successfully!');
      process.exit(0);
    }

    qCount++;
    console.log(`Question count: ${qCount}`);
    
    if (qCount > 10) {
      console.log('Test completed: reached more than 10 questions successfully.');
      process.exit(0);
    }

    // Simulate thinking and responding
    setTimeout(() => {
      const answer = `This is my test answer to question number ${qCount}. I have experience in React and Node.js.`;
      console.log(`[USER]: ${answer}`);
      socket.emit('user-message', answer);
    }, 2000);
  }
});

socket.on('ai-thinking', () => {
  console.log('... AI is thinking ...');
});

setTimeout(() => {
  console.log('Test timed out after 30 seconds.');
  process.exit(1);
}, 30000);
