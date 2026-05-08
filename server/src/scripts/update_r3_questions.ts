import mongoose from 'mongoose';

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
  await mongoose.connect('mongodb://localhost:27017/codearena');
  
  // Clear existing R3 questions to avoid duplicates or mess
  await Question.deleteMany({ round: 3 });

  const r3Questions = [
    {
      round: 3,
      category: 'cipher',
      questionType: 'challenge',
      title: 'Trial I: The Cryptic Gateway',
      prompt: 'Your first objective is to crack the security barrier. Cooperate to find the secret passphrase.',
      mageRolePrompt: 'The firewall requires a "Forward Shift 5" sequence. Your plaintext is "CODE". Broadcast the result.',
      warriorRolePrompt: 'The Mage is calculating the shift. Wait for the broadcast, then select the matching override.',
      optionA: 'HTIJ',
      optionB: 'GSHI',
      optionC: 'IUKL',
      optionD: 'ASDF',
      correctAnswer: 'HTIJ',
      basePoints: 100,
      sortOrder: 1
    },
    {
      round: 3,
      category: 'logic',
      questionType: 'challenge',
      title: 'Trial II: Numerical Equilibrium',
      prompt: 'The core mainframe requires a balanced equation to unlock. Stabilize the system.',
      mageRolePrompt: 'Solve the logical equilibrium: (X * 2) + 10 = 50. Find the value of X and broadcast it.',
      warriorRolePrompt: 'The Mage is calculating the equilibrium constant. Once received, execute the final balance.',
      optionA: '10',
      optionB: '15',
      optionC: '20',
      optionD: '25',
      correctAnswer: '20',
      basePoints: 100,
      sortOrder: 2
    },
    {
      round: 3,
      category: 'override',
      questionType: 'challenge',
      title: 'Trial III: Final System Override',
      prompt: 'Final showdown. Synchronize your commands to claim absolute control of the Arena.',
      mageRolePrompt: 'Reverse the validation string "ARENA" and append "!" to generate the override key.',
      warriorRolePrompt: 'The final override sequence is being generated. Match the Mage\'s broadcast to finish the round.',
      optionA: 'ANERA!',
      optionB: 'ARENA!',
      optionC: '!ANERA',
      optionD: '!ARENA',
      correctAnswer: 'ANERA!',
      basePoints: 200,
      sortOrder: 3
    }
  ];

  await Question.insertMany(r3Questions);
  console.log('Round 3 questions updated successfully with humanized text and MCQ options.');
  process.exit(0);
}

updateQuestions();
