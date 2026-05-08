const fs = require('fs');
let code = fs.readFileSync('seed.ts', 'utf-8');
const blocks = code.split(/(?=\n  \{)/);
let newCode = blocks.map(block => {
    if (!block.includes('basePoints:')) return block;
    const isMcq = block.includes("questionType: 'mcq'") || block.includes("questionType: 'support_puzzle'");
    const diffMatch = block.match(/difficulty:\s*(\d)/);
    const difficulty = diffMatch ? parseInt(diffMatch[1]) : 1;
    let newPoints = 10;
    if (isMcq) {
        newPoints = 10;
    } else {
        if (difficulty <= 2) newPoints = 50;
        else if (difficulty === 3) newPoints = 75;
        else newPoints = 100;
    }
    return block.replace(/basePoints:\s*\d+/, `basePoints: ${newPoints}`);
}).join('');
fs.writeFileSync('seed.ts', newCode);
console.log('Done!');
