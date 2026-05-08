const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  round: Number,
  category: String,
  questionType: String,
  title: String,
  prompt: String,
  correctAnswer: String,
  basePoints: Number,
  mageRolePrompt: String,
  warriorRolePrompt: String,
  optionA: String,
  optionB: String,
  optionC: String,
  optionD: String,
  sortOrder: Number
});

const Question = mongoose.model('Question', questionSchema);

async function updateQuestions() {
  try {
    await mongoose.connect('mongodb://localhost:27017/codearena');
    console.log('Connected to MongoDB');
    
    // Clear existing R3 questions
    await Question.deleteMany({ round: 3 });

    const r3Questions = [
      {
        round: 3,
        category: 'logic',
        questionType: 'challenge',
        title: 'Trial I: Database Detective',
        prompt: 'A massive database leak has occurred. Filter the logs to find the suspect.',
        mageRolePrompt: 'Write a .filter() script to find the employee in the "IT" department who made a transaction over $5,000 on a Tuesday. Assume the list is named "records". Broadcast their ID.',
        warriorRolePrompt: 'The Mage is parsing 500 records. Based on their filtered output, identify the correct Transaction ID to lock the suspect.',
        optionA: 'TX_9921_IT',
        optionB: 'TX_5501_HR',
        optionC: 'TX_1022_IT',
        optionD: 'TX_8872_FIN',
        correctAnswer: 'TX_9921_IT',
        basePoints: 500,
        sortOrder: 1
      },
      {
        round: 3,
        category: 'override',
        questionType: 'challenge',
        title: 'Trial II: Legacy Code Nightmare',
        prompt: 'This obfuscated algorithm is leaking memory. Refactor it to find the stable output.',
        mageRolePrompt: 'Refactor the provided messy code. It calculates (n * 2) / 3 for all primes up to 20. Find the sum of the resulting integers. Broadcast the result.',
        warriorRolePrompt: 'The Mage is debugging a legacy disaster. Identify the final calculated value from their clean refactor.',
        optionA: '52',
        optionB: '48',
        optionC: '61',
        optionD: '39',
        correctAnswer: '52',
        basePoints: 750,
        sortOrder: 2
      },
      {
        round: 3,
        category: 'chained',
        questionType: 'challenge',
        title: 'Trial III: The Chained Payload',
        prompt: 'THE FINAL OVERRIDE. Complete the 3-Step Protocol to generate the terminal key.',
        mageRolePrompt: 'STEP 1: Calculate X (Sum of numbers 1-1000 divisible by 7). STEP 3: Shift "ARENA" forward by (X % 5) spaces. Broadcast the word + _Y (from Warrior).',
        warriorRolePrompt: 'STEP 2: Calculate Y (Decimal conversion of binary 110110101). STEP 3: Provide Y to the Mage to complete the key [Word]_[Y].',
        optionA: 'BSFOB_437',
        optionB: 'ARENA_437',
        optionC: 'CTGPB_437',
        optionD: 'BSFOB_255',
        correctAnswer: 'BSFOB_437',
        basePoints: 2000,
        sortOrder: 3
      }
    ];

    await Question.insertMany(r3Questions);
    console.log('Mainframe Override Trials deployed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

updateQuestions();
