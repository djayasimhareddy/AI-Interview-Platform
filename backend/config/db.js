const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

let mongoServer;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // Only use in-memory database if explicitly requested via 'memory' keyword
    if (uri === 'memory') {
      console.log('Starting local MongoDB server with persistent storage...');
      
      const dbPath = path.join(__dirname, '../data/db');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      mongoServer = await MongoMemoryServer.create({
        instance: {
          dbPath: dbPath,
          storageEngine: 'wiredTiger'
        }
      });
      uri = mongoServer.getUri();
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Seed dummy data if using memory server or local dev
    if (uri.includes('127.0.0.1') || uri.includes('localhost') || uri.includes('memory')) {
      const Challenge = require('../models/Challenge');
      const questions = require('../data/questions');
      const count = await Challenge.countDocuments();
      // If we have fewer questions or missing externalLink, re-seed
      const firstChallenge = await Challenge.findOne();
      if (count < questions.length || (firstChallenge && !firstChallenge.externalLink)) {
        console.log('Refreshing DSA challenges database for Tracker feature...');
        await Challenge.deleteMany({});
        await Challenge.insertMany(questions);
        console.log(`Seeded ${questions.length} DSA challenges successfully.`);
      }
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
