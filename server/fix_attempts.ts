import mongoose from 'mongoose';
import Attempt from './src/models/Attempt';
import Question from './src/models/Question';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

async function fix() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena');
  const trial1 = await Question.findOne({ title: 'Trial I: Student Registry Query' });
  if (trial1) {
    const res = await Attempt.updateMany(
      { answer: '21' },
      { $set: { questionId: trial1._id } }
    );
    console.log('Fixed old attempts:', res);
  }
  process.exit(0);
}
fix();
