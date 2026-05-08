import mongoose from 'mongoose';
import Question from '../models/Question';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';

const r3LogicQuestions = [
  {
    round: 3,
    category: 'python',
    questionType: 'challenge',
    title: 'Trial I: Student Registry Query',
    prompt: 'Analyze the secure student database. Extract the requested record to bypass the encryption layer.',
    mageRolePrompt: 'Access the student registry using Python and Pandas. The system needs the age of the student named "RIYA". Write a script to find and print this value.',
    warriorRolePrompt: 'The Mage is querying the student registry for "RIYA\'S AGE". Once the transmission arrives, input the numeric value into the terminal.',
    query: 'Find the AGE of the student named "RIYA" from the provided dataset.',
    csvData: 'ID,NAME,AGE,DEPT\n101,AMAN,20,BCA\n102,RIYA,21,BSC\n103,YASH,19,BCA',
    starterCode: `import pandas as pd\nimport io\n\n# Loading the dataset from the CSV provided\ncsv_data = """ID,NAME,AGE,DEPT\n101,AMAN,20,BCA\n102,RIYA,21,BSC\n103,YASH,19,BCA"""\n\ndf = pd.read_csv(io.StringIO(csv_data))\n\n# Write your logic below to find RIYA's age\n# Use: print(f"RIYA's AGE is: {age_value}")\n`,
    correctAnswer: '21',
    basePoints: 150,
    sortOrder: 1
  },
  {
    round: 3,
    category: 'python',
    questionType: 'challenge',
    title: 'Trial II: Transaction Audit',
    prompt: 'Analyze the secure transaction logs. Extract the missing security checksum.',
    mageRolePrompt: 'Access the transaction logs using Python and Pandas. Find the total transaction amount for "ACCOUNT_A". Print the numeric value.',
    warriorRolePrompt: 'The Mage is calculating the total transaction amount for "ACCOUNT_A". Once the transmission arrives, input the numeric value into the terminal.',
    query: 'Find the total AMOUNT of transactions for "ACCOUNT_A".',
    csvData: 'TXN_ID,ACCOUNT,AMOUNT,STATUS\nTX01,ACCOUNT_A,500,SUCCESS\nTX02,ACCOUNT_B,300,FAILED\nTX03,ACCOUNT_A,250,SUCCESS',
    starterCode: `import pandas as pd\nimport io\n\n# Loading the dataset from the CSV provided\ncsv_data = """TXN_ID,ACCOUNT,AMOUNT,STATUS\nTX01,ACCOUNT_A,500,SUCCESS\nTX02,ACCOUNT_B,300,FAILED\nTX03,ACCOUNT_A,250,SUCCESS"""\n\ndf = pd.read_csv(io.StringIO(csv_data))\n\n# Write your logic below to find the total amount for ACCOUNT_A\n`,
    correctAnswer: '750',
    basePoints: 200,
    sortOrder: 2
  }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    
    console.log('Cleaning up existing Round 3 questions...');
    await Question.deleteMany({ round: 3 });
    
    console.log('Inserting new logic-based Round 3 questions...');
    await Question.insertMany(r3LogicQuestions);
    
    console.log('Successfully seeded Round 3 logic questions!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
