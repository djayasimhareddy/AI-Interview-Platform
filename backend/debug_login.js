const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');
require("dotenv").config({ path: __dirname + "/.env" });

const debugLogin = async () => {
    try {
        await connectDB();
        console.log("✅ Connected to DB");

        const email = "test@example.com"; // Change to an existing user email
        const password = "password123";

        console.log(`🔍 Checking user: ${email}`);
        const user = await User.findOne({ email });

        if (!user) {
            console.log("❌ User not found");
            process.exit(0);
        }

        console.log("🔓 Attempting matchPassword...");
        const isMatch = await user.matchPassword(password);
        console.log(`Match result: ${isMatch}`);

        process.exit(0);
    } catch (err) {
        console.error("❌ Debug Error:", err);
        process.exit(1);
    }
};

debugLogin();
