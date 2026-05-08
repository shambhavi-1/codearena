import mongoose from 'mongoose';
import Question from './src/models/Question';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';

const round3Questions = [
  {
    round: 3,
    category: 'sql',
    questionType: 'challenge',
    difficulty: 2,
    title: 'Data Scout: The HR Leak',
    prompt: "An urgent memo was leaked. Find the ID of the employee who matches these simplified criteria:\n1. Transaction Amount strictly OVER $2,000.\n2. Transaction occurred on a 'Monday'.\n3. Employee's Last Name starts with the letter 'A'.\n4. Employee belongs to the 'HR' department.",
    mageRolePrompt: "You are the Architect. Guide your Warrior. Rules: 1. Amount > 2000. 2. Day: Monday. 3. Last Name starts with 'A'. 4. Dept: HR. The data table is visible to your Warrior.",
    warriorRolePrompt: "You are the Coder. Use the Transaction Logs table. Find the unique Employee ID matching your Mage's rules.",
    correctAnswer: 'EMP_101',
    basePoints: 50,
    sortOrder: 1,
    tableData: {
      name: 'Transaction Logs',
      columns: ['EmployeeID', 'LastName', 'Department', 'TransactionAmount', 'DayOfWeek'],
      rows: [
        ['EMP_101', 'Adams', 'HR', 2500, 'Monday'],
        ['EMP_205', 'Smith', 'IT', 4800, 'Tuesday'],
        ['EMP_309', 'Abbott', 'HR', 1500, 'Monday'],
        ['EMP_742', 'Snyder', 'IT', 8500, 'Tuesday'],
        ['EMP_412', 'Allen', 'Sales', 3000, 'Monday'],
        ['EMP_518', 'Davis', 'IT', 9000, 'Wednesday'],
        ['EMP_621', 'Sutton', 'HR', 7500, 'Tuesday'],
        ['EMP_803', 'Swanson', 'IT', 4500, 'Tuesday'],
        ['EMP_914', 'Austin', 'HR', 2100, 'Friday'],
        ['EMP_125', 'Stephens', 'IT', 12000, 'Friday'],
        ['EMP_743', 'Snyder', 'Finance', 9000, 'Tuesday'],
        ['EMP_744', 'Anderson', 'HR', 2000, 'Monday'], // Exact 2000, not > 2000
        ['EMP_745', 'Snyder', 'IT', 5100, 'Monday']
      ]
    }
  },
  {
    round: 3,
    category: 'python',
    questionType: 'challenge',
    difficulty: 2,
    title: 'The Messy Loop',
    prompt: "This code is written poorly. Clean it up or trace it to find the output. It is intended to calculate the sum of all EVEN numbers between 1 and 20.",
    mageRolePrompt: "You are the Architect. Analyze the logic. It sums even numbers from 1 to 20: 2 + 4 + 6 + 8 + 10 + 12 + 14 + 16 + 18 + 20. Total is 110. Direct your Warrior to the answer.",
    warriorRolePrompt: "You are the Coder. Listen to your Mage. Calculate the sum of all even numbers between 1 and 20. Output only the final integer.",
    starterCode: `def calculate():
    x = 1
    y = 20
    total = 0
    # This loop is messy but it works
    for k in range(x, y + 1):
        if k % 2 == 0:
            val = k
            total = total + val
            # random junk
            m = 0
            while m < 5:
                m += 1
    return total`,
    correctAnswer: '110',
    basePoints: 50,
    sortOrder: 2
  },
  {
    round: 3,
    category: 'cipher',
    questionType: 'challenge',
    difficulty: 3,
    title: 'The Binary Chain',
    prompt: '"The Mainframe is locked. Follow the 3-Step Protocol."\n\nStep 1: Calculate X. X is the sum of all numbers between 1 and 100 that are divisible by 5.\nStep 2: Calculate Y. Y is the decimal conversion of binary: 10101\nStep 3: Take the word CODE. Shift every letter forward by (X % 4) spaces. Finally, attach _Y to the end.',
    mageRolePrompt: "You are the Architect. Calculate X: Sum of 1 to 100 divisible by 5 (5+10+...+100 = 1050). Communicate X to your Warrior.",
    warriorRolePrompt: "You are the Coder. Calculate Y: Decimal of 10101 (16+4+1 = 21). Use X from your Mage to find Shift (X % 4). Shift 'CODE' by that amount and append _Y.",
    correctAnswer: 'EQFG_21',
    basePoints: 100,
    sortOrder: 3
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Question.deleteMany({ round: 3 });
    console.log('Deleted old Round 3 questions');

    await Question.insertMany(round3Questions);
    console.log('Seeded Simplified Round 3 challenges successfully');

    process.exit(0);
  } catch (err) {
    console.error('Error seeding Round 3:', err);
    process.exit(1);
  }
}

seed();
