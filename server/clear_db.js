const mongoose = require('mongoose');
require('dotenv').config();

const clearDB = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const collections = ['bossstates', 'teams', 'tournaments', 'attempts', 'questions', 'players'];
    
    for (const col of collections) {
      const result = await mongoose.connection.collection(col).deleteMany({});
      console.log(`Cleared collection: ${col} (${result.deletedCount} documents)`);
    }

    console.log('Database cleanup complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error clearing database:', err);
    process.exit(1);
  }
};

clearDB();
