import mongoose from 'mongoose';
import Question from './src/models/Question';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';

const questions = [
  // ROUND 1 PHASE A - MCQ (20 questions)
  {
    round: 1, phase: 'A', category: 'python', questionType: 'mcq', difficulty: 1,
    prompt: 'What is the output of: print(type([1, 2]))',
    optionA: "<class 'list'>", optionB: "<class 'tuple'>", optionC: "<class 'array'>", optionD: "<class 'set'>",
    correctAnswer: 'A', basePoints: 10, sortOrder: 1
  },
  {
    round: 1, phase: 'A', category: 'python', questionType: 'mcq', difficulty: 1,
    prompt: 'Which method adds an element to the end of a list?',
    optionA: 'add()', optionB: 'push()', optionC: 'append()', optionD: 'extend()',
    correctAnswer: 'C', basePoints: 10, sortOrder: 2
  },
  {
    round: 1, phase: 'A', category: 'c', questionType: 'mcq', difficulty: 2,
    prompt: 'What is the size of a pointer on a 64-bit system?',
    optionA: '2 bytes', optionB: '4 bytes', optionC: '8 bytes', optionD: '16 bytes',
    correctAnswer: 'C', basePoints: 10, sortOrder: 3
  },
  {
    round: 1, phase: 'A', category: 'html', questionType: 'mcq', difficulty: 1,
    prompt: 'Which HTML element is used for the largest heading?',
    optionA: '<heading>', optionB: '<h6>', optionC: '<head>', optionD: '<h1>',
    correctAnswer: 'D', basePoints: 10, sortOrder: 4
  },
  {
    round: 1, phase: 'A', category: 'sql', questionType: 'mcq', difficulty: 2,
    prompt: 'Which SQL keyword is used to sort the result-set?',
    optionA: 'SORT BY', optionB: 'ORDER BY', optionC: 'ALIGN BY', optionD: 'GROUP BY',
    correctAnswer: 'B', basePoints: 10, sortOrder: 5
  },
  {
    round: 1, phase: 'A', category: 'iq', questionType: 'mcq', difficulty: 2,
    prompt: 'Complete the sequence: 2, 6, 12, 20, 30, ?',
    optionA: '36', optionB: '40', optionC: '42', optionD: '45',
    correctAnswer: 'C', basePoints: 10, sortOrder: 6
  },
  {
    round: 1, phase: 'A', category: 'spatial', questionType: 'mcq', difficulty: 2,
    prompt: 'If you rotate a square 90 degrees 4 times, how many degrees total has it rotated?',
    optionA: '90', optionB: '180', optionC: '270', optionD: '360',
    correctAnswer: 'D', basePoints: 10, sortOrder: 7
  },
  {
    round: 1, phase: 'A', category: 'python', questionType: 'mcq', difficulty: 2,
    prompt: 'How do you create a dictionary in Python?',
    optionA: 'x = []', optionB: 'x = ()', optionC: 'x = {}', optionD: 'x = set()',
    correctAnswer: 'C', basePoints: 10, sortOrder: 8
  },
  {
    round: 1, phase: 'A', category: 'c', questionType: 'mcq', difficulty: 3,
    prompt: 'What does the "volatile" keyword mean in C?',
    optionA: 'The variable can be changed by external processes', optionB: 'The variable is stored in cache', optionC: 'The variable is constant', optionD: 'The variable is deleted after use',
    correctAnswer: 'A', basePoints: 10, sortOrder: 9
  },
  {
    round: 1, phase: 'A', category: 'html', questionType: 'mcq', difficulty: 1,
    prompt: 'What is the correct tag for a line break?',
    optionA: '<break>', optionB: '<lb>', optionC: '<br>', optionD: '<hr>',
    correctAnswer: 'C', basePoints: 10, sortOrder: 10
  },
  {
    round: 1, phase: 'A', category: 'sql', questionType: 'mcq', difficulty: 3,
    prompt: 'Which JOIN returns all records when there is a match in either left or right table?',
    optionA: 'INNER JOIN', optionB: 'LEFT JOIN', optionC: 'RIGHT JOIN', optionD: 'FULL OUTER JOIN',
    correctAnswer: 'D', basePoints: 10, sortOrder: 11
  },
  {
    round: 1, phase: 'A', category: 'iq', questionType: 'mcq', difficulty: 1,
    prompt: 'Which word does NOT belong with the others?',
    optionA: 'Leopard', optionB: 'Cougar', optionC: 'Elephant', optionD: 'Lion',
    correctAnswer: 'C', basePoints: 10, sortOrder: 12
  },
  {
    round: 1, phase: 'A', category: 'python', questionType: 'mcq', difficulty: 2,
    prompt: 'What is the result of 3 ** 2?',
    optionA: '6', optionB: '9', optionC: '5', optionD: 'None',
    correctAnswer: 'B', basePoints: 10, sortOrder: 13
  },
  {
    round: 1, phase: 'A', category: 'c', questionType: 'mcq', difficulty: 2,
    prompt: 'Which function is used to allocate memory dynamically in C?',
    optionA: 'alloc()', optionB: 'malloc()', optionC: 'mem()', optionD: 'new()',
    correctAnswer: 'B', basePoints: 10, sortOrder: 14
  },
  {
    round: 1, phase: 'A', category: 'html', questionType: 'mcq', difficulty: 2,
    prompt: 'What is the correct CSS property for text color?',
    optionA: 'text-color', optionB: 'font-color', optionC: 'color', optionD: 'foreground',
    correctAnswer: 'C', basePoints: 10, sortOrder: 15
  },
  {
    round: 1, phase: 'A', category: 'sql', questionType: 'mcq', difficulty: 1,
    prompt: 'Which SQL statement is used to delete data from a database?',
    optionA: 'REMOVE', optionB: 'COLLAPSE', optionC: 'DELETE', optionD: 'TRUNCATE',
    correctAnswer: 'C', basePoints: 10, sortOrder: 16
  },
  {
    round: 1, phase: 'A', category: 'iq', questionType: 'mcq', difficulty: 3,
    prompt: 'If 5 people can build 5 houses in 5 days, how many days does it take 100 people to build 100 houses?',
    optionA: '100', optionB: '20', optionC: '5', optionD: '1',
    correctAnswer: 'C', basePoints: 10, sortOrder: 17
  },
  {
    round: 1, phase: 'A', category: 'spatial', questionType: 'mcq', difficulty: 3,
    prompt: 'How many faces does a hexagonal prism have?',
    optionA: '6', optionB: '8', optionC: '12', optionD: '18',
    correctAnswer: 'B', basePoints: 10, sortOrder: 18
  },
  {
    round: 1, phase: 'A', category: 'python', questionType: 'mcq', difficulty: 3,
    prompt: 'What is the output of print(0.1 + 0.2 == 0.3)?',
    optionA: 'True', optionB: 'False', optionC: 'Error', optionD: 'None',
    correctAnswer: 'B', basePoints: 10, sortOrder: 19
  },
  {
    round: 1, phase: 'A', category: 'c', questionType: 'mcq', difficulty: 1,
    prompt: 'Which operator is used for bitwise AND?',
    optionA: '&&', optionB: '&', optionC: '|', optionD: '^',
    correctAnswer: 'B', basePoints: 10, sortOrder: 20
  },

  // ROUND 1 PHASE B - FRACTURED TRIALS (15 trials with increasing difficulty)

  // --- TIER 1: INTERMEDIATE (Difficulty 3) ---
  {
    round: 1, phase: 'B', category: 'cipher', questionType: 'fragment', difficulty: 3,
    prompt: 'Trial 1: The Cryptic Gateway',
    mageFragment: 'A ancient cipher rules this gate. The key is 3. Reverse the temporal flow (Shift Backwards) to decode.',
    warriorFragment: 'THE ENCRYPTED SIGNAL READS: "FRGH"',
    correctAnswer: 'CODE', basePoints: 75, sortOrder: 1
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 3,
    prompt: 'Trial 2: Pointer Arithmetic',
    mageFragment: 'A pointer starts at index 0. It moves +3, then -1. What is the value at the final pointer position?',
    warriorFragment: 'MEMORY ARRAY: [10, 20, 30, 40, 50]',
    correctAnswer: '30', basePoints: 75, sortOrder: 2
  },
  {
    round: 1, phase: 'B', category: 'logic', questionType: 'fragment', difficulty: 3,
    prompt: 'Trial 3: Quantum Threshold',
    mageFragment: 'The guardian requires the decimal equivalent of the incoming binary stream.',
    warriorFragment: 'INCOMING DATASTREAM: 1011',
    correctAnswer: '11', basePoints: 75, sortOrder: 3
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 3,
    prompt: 'Trial 4: Scope Isolation',
    mageFragment: 'Determine the value of X after execution: let x = 5; { let x = 10; x += 5; } x *= 2;',
    warriorFragment: 'CODE SNIPPET: [See Mage Fragment]',
    correctAnswer: '10', basePoints: 75, sortOrder: 4
  },
  {
    round: 1, phase: 'B', category: 'cipher', questionType: 'fragment', difficulty: 3,
    prompt: 'Trial 5: Hexadecimal Offset',
    mageFragment: 'The gate is locked by a hex value. Add 0xA to the warrior data and return the decimal result.',
    warriorFragment: 'HEX DATA: 0x14',
    correctAnswer: '30', basePoints: 75, sortOrder: 5
  },

  // --- TIER 2: HARD (Difficulty 4) ---
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 4,
    prompt: 'Trial 6: Array Paradox',
    mageFragment: 'Apply the filter (x => x > 10), then map (x => x * 2), and sort (descending). Return the first element of the result.',
    warriorFragment: 'TARGET ARRAY: [5, 12, 8, 15, 3]',
    correctAnswer: '30', basePoints: 100, sortOrder: 6
  },
  {
    round: 1, phase: 'B', category: 'logic', questionType: 'fragment', difficulty: 4,
    prompt: 'Trial 7: Boolean Convergence',
    mageFragment: 'Solve the logic: (A AND B) OR (NOT C). A = Length of Warrior Data is even? (1/0). B = true. C = true.',
    warriorFragment: 'WARRIOR DATA: "CRYPTO"',
    correctAnswer: '1', basePoints: 100, sortOrder: 7
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 4,
    prompt: 'Trial 8: Object Schema Extraction',
    mageFragment: 'In the provided JSON, find the sum of "val" for all objects where "active" is true.',
    warriorFragment: 'JSON DATA: [{"val":10, "active":true}, {"val":20, "active":false}, {"val":15, "active":true}]',
    correctAnswer: '25', basePoints: 100, sortOrder: 8
  },
  {
    round: 1, phase: 'B', category: 'logic', questionType: 'fragment', difficulty: 4,
    prompt: 'Trial 9: Bitwise XOR Mask',
    mageFragment: 'Calculate the result of (DATA XOR MASK). Return as binary (4 bits).',
    warriorFragment: 'DATA: 1010 | MASK: 1100',
    correctAnswer: '0110', basePoints: 100, sortOrder: 9
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 4,
    prompt: 'Trial 10: Reduction Algorithm',
    mageFragment: 'Calculate: arr.reduce((acc, val) => acc + (val % 2 === 0 ? val : 0), 0).',
    warriorFragment: 'ARRAY: [1, 2, 3, 4, 5, 6]',
    correctAnswer: '12', basePoints: 100, sortOrder: 10
  },

  // --- TIER 3: LEGENDARY (Difficulty 5) ---
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 5,
    prompt: 'Trial 11: Closure Recursion',
    mageFragment: 'A function returns f(n) = n <= 1 ? 1 : n * f(n-1). Calculate f(4) and add it to the warrior seed.',
    warriorFragment: 'SEED: 10',
    correctAnswer: '34', basePoints: 100, sortOrder: 11
  },
  {
    round: 1, phase: 'B', category: 'logic', questionType: 'fragment', difficulty: 5,
    prompt: 'Trial 12: Ternary Hell',
    mageFragment: 'Determine the output: x > 10 ? (y < 5 ? "A" : "B") : (z === 0 ? "C" : "D").',
    warriorFragment: 'STATE: x=15, y=3, z=1',
    correctAnswer: 'A', basePoints: 100, sortOrder: 12
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 5,
    prompt: 'Trial 13: Object Key Mapping',
    mageFragment: 'Find the "type" of the entry where "status" matches the warriors code.',
    warriorFragment: 'DB: {"A1": {"type":"ERR", "status":500}, "B2": {"type":"OK", "status":200}} | CODE: 200',
    correctAnswer: 'OK', basePoints: 100, sortOrder: 13
  },
  {
    round: 1, phase: 'B', category: 'logic', questionType: 'fragment', difficulty: 5,
    prompt: 'Trial 14: Stack Management',
    mageFragment: 'A stack undergoes: PUSH 5, PUSH 10, POP, PUSH 20, POP, PUSH 30. What is the TOP element?',
    warriorFragment: 'SEQUENCE: [See Mage Fragment]',
    correctAnswer: '30', basePoints: 100, sortOrder: 14
  },
  {
    round: 1, phase: 'B', category: 'code', questionType: 'fragment', difficulty: 5,
    prompt: 'Trial 15: The Final Paradox',
    mageFragment: 'Identify the length of the set of unique values in the array after flatMapping nested children.',
    warriorFragment: 'NESTED: [[1, 2], [2, 3, 4], [1, 4, 5]]',
    correctAnswer: '5', basePoints: 100, sortOrder: 15
  },

  // ROUND 2 - BOSS RAID (15 coding questions for Mages)
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 2,
    title: 'The Summation Array',
    prompt: 'Write a function sum_array(arr) that returns the sum of all elements in the list.',
    starterCode: 'def sum_array(arr):\n    # Your code here\n    pass',
    testCases: [
      { input: [[1, 2, 3]], expectedOutput: 6 },
      { input: [[-1, 1]], expectedOutput: 0 }
    ],
    correctAnswer: 'return sum(arr)', basePoints: 50, sortOrder: 1
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 3,
    title: 'Fibonacci Sequence',
    prompt: 'Write a function fib(n) that returns the n-th Fibonacci number.',
    starterCode: 'def fib(n):\n    # Your code here\n    pass',
    testCases: [
      { input: [5], expectedOutput: 5 },
      { input: [10], expectedOutput: 55 }
    ],
    correctAnswer: 'if n <= 1: return n\n    return fib(n-1) + fib(n-2)', basePoints: 75, sortOrder: 2
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 2,
    title: 'Palindrome Check',
    prompt: 'Write a function is_palindrome(s) that returns True if s is a palindrome.',
    starterCode: 'def is_palindrome(s):\n    # Your code here\n    pass',
    testCases: [
      { input: ['racecar'], expectedOutput: true },
      { input: ['hello'], expectedOutput: false }
    ],
    correctAnswer: 'return s == s[::-1]', basePoints: 50, sortOrder: 3
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 2,
    title: 'Factorial',
    prompt: 'Write a function factorial(n) that returns n!',
    starterCode: 'def factorial(n):\n    # Your code here\n    pass',
    testCases: [
      { input: [5], expectedOutput: 120 },
      { input: [0], expectedOutput: 1 }
    ],
    correctAnswer: 'import math\n    return math.factorial(n)', basePoints: 50, sortOrder: 4
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 3,
    title: 'Prime Check',
    prompt: 'Write a function is_prime(n) that returns True if n is prime.',
    starterCode: 'def is_prime(n):\n    # Your code here\n    pass',
    testCases: [
      { input: [7], expectedOutput: true },
      { input: [10], expectedOutput: false }
    ],
    correctAnswer: 'if n < 2: return False\n    for i in range(2, int(n**0.5) + 1):\n        if n % i == 0: return False\n    return True', basePoints: 75, sortOrder: 5
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 3,
    title: 'Reverse Words',
    prompt: 'Write a function reverse_words(s) that reverses the order of words in s.',
    starterCode: 'def reverse_words(s):\n    # Your code here\n    pass',
    testCases: [
      { input: ['hello world'], expectedOutput: 'world hello' },
      { input: ['code arena'], expectedOutput: 'arena code' }
    ],
    correctAnswer: 'return " ".join(s.split()[::-1])', basePoints: 75, sortOrder: 6
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 4,
    title: 'Find Missing Number',
    prompt: 'Given a list containing n-1 distinct numbers in range 1 to n, find the missing number.',
    starterCode: 'def find_missing(arr, n):\n    # Your code here\n    pass',
    testCases: [
      { input: [[1, 2, 4, 5], 5], expectedOutput: 3 },
      { input: [[1, 2, 3], 4], expectedOutput: 4 }
    ],
    correctAnswer: 'return n*(n+1)//2 - sum(arr)', basePoints: 100, sortOrder: 7
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 4,
    title: 'Valid Parentheses',
    prompt: 'Write a function is_valid(s) that checks if brackets are closed in correct order.',
    starterCode: 'def is_valid(s):\n    # Your code here\n    pass',
    testCases: [
      { input: ['()[]{}'], expectedOutput: true },
      { input: ['([)]'], expectedOutput: false }
    ],
    correctAnswer: 'stack = []; d = {")":"(", "}":"{", "]":"["}; \n    for c in s:\n        if c in d.values(): stack.append(c)\n        elif stack and d[c] == stack[-1]: stack.pop()\n        else: return False\n    return not stack', basePoints: 100, sortOrder: 8
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 4,
    title: 'Binary Search',
    prompt: 'Write a function binary_search(arr, target) that returns the index of target in sorted arr, or -1.',
    starterCode: 'def binary_search(arr, target):\n    # Your code here\n    pass',
    testCases: [
      { input: [[1, 2, 3, 4, 5], 3], expectedOutput: 2 },
      { input: [[1, 2, 3, 4, 5], 6], expectedOutput: -1 }
    ],
    correctAnswer: 'low, high = 0, len(arr)-1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target: return mid\n        elif arr[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1', basePoints: 100, sortOrder: 9
  },
  {
    round: 2, phase: null, category: 'python', questionType: 'code', difficulty: 4,
    title: 'Anagram Check',
    prompt: 'Write a function is_anagram(s1, s2) that returns True if s1 and s2 are anagrams.',
    starterCode: 'def is_anagram(s1, s2):\n    # Your code here\n    pass',
    testCases: [
      { input: ['listen', 'silent'], expectedOutput: true },
      { input: ['hello', 'world'], expectedOutput: false }
    ],
    correctAnswer: 'return sorted(s1) == sorted(s2)', basePoints: 100, sortOrder: 10
  },

  // ROUND 2 - SUPPORT PUZZLES (20 high-quality puzzles for Warriors)
  {
    round: 2, phase: null, category: 'logic', questionType: 'support_puzzle', difficulty: 1,
    prompt: 'If 5 compilers take 5 minutes to build 5 apps, how long does it take 100 compilers to build 100 apps?',
    optionA: '100 minutes', optionB: '20 minutes', optionC: '5 minutes', optionD: '1 minute',
    correctAnswer: 'C', basePoints: 10, sortOrder: 11,
    hintText: 'HINT: Use Python\'s "sum()" function for the Summation challenge.'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 2,
    prompt: 'In binary, what is the result of (1010 AND 1100)?',
    optionA: '1000', optionB: '1110', optionC: '1111', optionD: '1010',
    correctAnswer: 'A', basePoints: 10, sortOrder: 12,
    hintText: 'HINT: Fibonacci can be solved efficiently using recursion or a simple loop.'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 2,
    prompt: 'Which protocol is used to resolve a domain name to an IP address?',
    optionA: 'HTTP', optionB: 'FTP', optionC: 'DNS', optionD: 'SSH',
    correctAnswer: 'C', basePoints: 10, sortOrder: 13,
    hintText: 'HINT: Palindrome check can be done by comparing s with s[::-1].'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 2,
    prompt: 'What is the hexadecimal representation of the decimal number 31?',
    optionA: '0x1F', optionB: '0x21', optionC: '0x1A', optionD: '0x20',
    correctAnswer: 'A', basePoints: 10, sortOrder: 14,
    hintText: 'HINT: Python has a built-in "math.factorial(n)" function.'
  },
  {
    round: 2, phase: null, category: 'logic', questionType: 'support_puzzle', difficulty: 3,
    prompt: 'Look at this series: 7, 10, 8, 11, 9, 12, ... What number should come next?',
    optionA: '7', optionB: '10', optionC: '12', optionD: '13',
    correctAnswer: 'B', basePoints: 10, sortOrder: 15,
    hintText: 'HINT: To check for prime, iterate from 2 up to sqrt(n).'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 2,
    prompt: 'Which data structure follows the First-In-First-Out (FIFO) principle?',
    optionA: 'Stack', optionB: 'Queue', optionC: 'Tree', optionD: 'Graph',
    correctAnswer: 'B', basePoints: 10, sortOrder: 16,
    hintText: 'HINT: Use " ".join(s.split()[::-1]) to reverse the order of words.'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 3,
    prompt: 'In Git, which command is used to combine changes from one branch into another?',
    optionA: 'git push', optionB: 'git pull', optionC: 'git merge', optionD: 'git checkout',
    correctAnswer: 'C', basePoints: 10, sortOrder: 17,
    hintText: 'HINT: Missing number formula: n*(n+1)//2 - sum(arr).'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 3,
    prompt: 'What is the time complexity of searching for an element in a balanced Binary Search Tree?',
    optionA: 'O(1)', optionB: 'O(n)', optionC: 'O(log n)', optionD: 'O(n^2)',
    correctAnswer: 'C', basePoints: 10, sortOrder: 18,
    hintText: 'HINT: For valid parentheses, use a stack and a dictionary for mapping.'
  },
  {
    round: 2, phase: null, category: 'tech', questionType: 'support_puzzle', difficulty: 2,
    prompt: 'Which of these is NOT a primitive data type in most programming languages?',
    optionA: 'Integer', optionB: 'Boolean', optionC: 'Array', optionD: 'Character',
    correctAnswer: 'C', basePoints: 10, sortOrder: 19,
    hintText: 'HINT: Binary search uses low and high pointers to narrow the range.'
  },
  {
    round: 2, phase: null, category: 'logic', questionType: 'support_puzzle', difficulty: 4,
    prompt: 'A man is looking at a photograph of someone. His friend asks who it is. The man replies, "Brothers and sisters I have none, but that man\'s father is my father\'s son." Who is in the photograph?',
    optionA: 'His father', optionB: 'His son', optionC: 'Himself', optionD: 'His nephew',
    correctAnswer: 'B', basePoints: 10, sortOrder: 20,
    hintText: 'HINT: Two strings are anagrams if sorted(s1) == sorted(s2).'
  },
  // Add more as needed...

  // ROUND 3 - THE COLOSSEUM (3 challenges)
  {
    round: 3, phase: null, category: 'cipher', questionType: 'challenge', challengeNumber: 1, challengeStep: 1,
    title: 'The First Trial: Encryption',
    prompt: 'The Mage sees the encryption rule. The Warrior must submit the correct ciphertext.',
    mageRolePrompt: 'RULE: SHIFT EVERY CHARACTER BY 5 POSITIONS FORWARD.',
    warriorRolePrompt: 'PLAINTEXT: "CODE"',
    correctAnswer: 'HTIJ', basePoints: 50, sortOrder: 1
  },
  {
    round: 3, phase: null, category: 'cipher', questionType: 'challenge', challengeNumber: 2, challengeStep: 1,
    title: 'The Second Trial: Logic',
    prompt: 'The Mage sees the formula. The Warrior must solve the input.',
    mageRolePrompt: 'FORMULA: (X * 2) + 10. FIND X GIVEN RESULT 30.',
    warriorRolePrompt: 'RESULT: 30',
    correctAnswer: '10', basePoints: 50, sortOrder: 2
  },
  {
    round: 3, phase: null, category: 'cipher', questionType: 'challenge', challengeNumber: 3, challengeStep: 1,
    title: 'The Final Trial: The Ghost',
    prompt: 'The Final Showdown. Decode the complex string.',
    mageRolePrompt: 'REVERSE THEN ADD "!" AT THE END.',
    warriorRolePrompt: 'DATA: "ARENA"',
    correctAnswer: 'ANERA!', basePoints: 50, sortOrder: 3
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    await Question.deleteMany({});
    console.log('Cleared existing questions.');

    await Question.insertMany(questions);
    console.log(`Successfully seeded ${questions.length} questions.`);

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
console.error('Seeding failed:', err);
process.exit(1);
  }
}

seed();
