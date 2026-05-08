const mongoose = require('mongoose');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/codearena');
  const result = await mongoose.connection.collection('tournaments').updateMany(
    { status: 'waiting' },
    { $set: { status: 'setup' } }
  );
  console.log('Updated:', result.modifiedCount);
  process.exit(0);
}

fix();
