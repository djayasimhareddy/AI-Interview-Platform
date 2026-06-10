const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'db');
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

async function run() {
  const mongoServer = await MongoMemoryServer.create({
    instance: {
      dbPath: dbPath,
      storageEngine: 'wiredTiger'
    }
  });
  const uri = mongoServer.getUri();
  console.log('URI:', uri);
  
  await mongoose.connect(uri);
  const TestModel = mongoose.model('Test', new mongoose.Schema({ name: String }));
  
  const count = await TestModel.countDocuments();
  console.log('Count before:', count);
  
  await TestModel.create({ name: 'test' });
  console.log('Count after:', await TestModel.countDocuments());
  
  await mongoose.disconnect();
  await mongoServer.stop();
}
run().catch(console.error);
