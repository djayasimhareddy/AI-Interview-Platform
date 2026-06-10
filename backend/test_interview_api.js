const mongoose = require('mongoose');
const request = require('supertest');
const express = require('express');
const connectDB = require('./config/db');
require("dotenv").config({ path: __dirname + "/.env" });

const app = express();
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/interview", require("./routes/interviewRoutes"));

const testInterviewFlow = async () => {
    try {
        await connectDB();
        console.log("✅ Connected to DB");

        // 1. Register a test user
        const testUser = {
            name: "Test User",
            email: `test${Date.now()}@example.com`,
            password: "password123"
        };
        
        console.log("📝 Registering test user...");
        const resReg = await request(app).post('/api/auth/register').send(testUser);
        const token = resReg.body.token;
        if (!token) throw new Error("Failed to register user");
        console.log("✅ Registered and got token");

        // 2. Start Interview
        console.log("🚀 Starting interview for Software Engineer...");
        const resStart = await request(app)
            .post('/api/interview/start')
            .set('Authorization', `Bearer ${token}`)
            .send({ role: 'Software Engineer', jobDescription: 'Must know Node and React' });
        
        if (resStart.status !== 201) {
            console.error(resStart.body);
            throw new Error(`Start failed with status ${resStart.status}`);
        }
        
        const interviewId = resStart.body._id;
        console.log(`✅ Interview created: ${interviewId}`);
        console.log(`Questions generated:`, resStart.body.questions.map(q => q.question));

        // 3. Submit Answers
        console.log("✍️ Submitting answers...");
        for (let i = 0; i < resStart.body.questions.length; i++) {
            const resAns = await request(app)
                .post(`/api/interview/${interviewId}/answer`)
                .set('Authorization', `Bearer ${token}`)
                .send({ questionIndex: i, answer: `Here is my detailed answer to question ${i + 1}. I have a lot of experience with React and Node.js.` });
            
            if (resAns.status !== 200) throw new Error(`Answer ${i} failed`);
            console.log(`   ✅ Answer ${i} submitted`);
        }

        // 4. Get Final Results
        console.log("📊 Requesting final evaluation...");
        const resResult = await request(app)
            .post(`/api/interview/${interviewId}/result`)
            .set('Authorization', `Bearer ${token}`);
            
        if (resResult.status !== 200) {
            console.error(resResult.body);
            throw new Error(`Result generation failed with status ${resResult.status}`);
        }

        console.log("✅ Final Evaluation Generated!");
        console.log(JSON.stringify(resResult.body.finalFeedback, null, 2));
        
        console.log("🎉 End-to-end test completed successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Test Failed:", err);
        process.exit(1);
    }
};

testInterviewFlow();
