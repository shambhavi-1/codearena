import mongoose from 'mongoose';
import Question from '../models/Question';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';

const updateHints = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Update Code Questions with multi-stage hints
    const codeQuestions = [
      { title: "The Summation Array", h1: "Use Python's sum() function.", h2: "Remember to return the result of sum(arr)." },
      { title: "Fibonacci Sequence", h1: "Use recursion: f(n) = f(n-1) + f(n-2).", h2: "Don't forget the base cases: if n <= 1 return n." },
      { title: "Palindrome Check", h1: "Compare string with its reverse.", h2: "Syntax: s == s[::-1] checks for palindrome efficiently." },
      { title: "Factorial", h1: "The 'math' module has a built-in factorial function.", h2: "Or use a loop: multiply numbers from 1 to n." },
      { title: "Prime Check", h1: "Check divisibility from 2 to sqrt(n).", h2: "If any number divides n, it's not prime." },
      { title: "Reverse Words", h1: "Split the string into words first.", h2: "Use ' '.join(words[::-1]) to reverse the order." },
      { title: "Find Missing Number", h1: "Sum of first n numbers is n*(n+1)/2.", h2: "The missing number is (Expected Sum - Actual Sum)." },
      { title: "Valid Parentheses", h1: "Use a Stack to track open brackets.", h2: "Pop from stack when you find a matching closing bracket." },
      { title: "Binary Search", h1: "Maintain 'low' and 'high' pointers.", h2: "Update pointers based on if target is > or < middle element." },
      { title: "Anagram Check", h1: "Two strings are anagrams if they have the same characters.", h2: "Sorting both strings and comparing is the easiest check." }
    ];

    for (const q of codeQuestions) {
      await Question.updateOne(
        { title: q.title, round: 2, questionType: 'code' },
        { $set: { hintText: q.h1, hintText2: q.h2 } }
      );
      console.log(`Updated hints for: ${q.title}`);
    }

    // 2. Clear confusing hints from support puzzles
    const result = await Question.updateMany(
      { round: 2, questionType: 'support_puzzle' },
      { $set: { hintText: 'INTEL UNLOCKED: Check your partner\'s terminal!' } }
    );
    console.log(`Updated ${result.modifiedCount} support puzzles.`);

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
};

updateHints();
