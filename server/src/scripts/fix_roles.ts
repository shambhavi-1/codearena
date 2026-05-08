import mongoose from 'mongoose';
import Player from '../models/Player';
import Team from '../models/Team';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';

const fixPlayerRoles = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const teams = await Team.find();
    for (const team of teams) {
      const players = await Player.find({ teamId: team._id });
      if (players.length === 0) continue;

      console.log(`Processing Team: ${team._id} (${players.length} players)`);

      // If we have at least 2 players, ensure one is Mage and one is Warrior
      if (players.length >= 2) {
        // Sort by score or name to be deterministic
        const sorted = players.sort((a: any, b: any) => (b.r1aScore || 0) - (a.r1aScore || 0));
        
        // Update first as Mage
        await Player.findByIdAndUpdate(sorted[0]._id, { 
          characterClass: 'Mage', 
          isDominant: true 
        });
        console.log(`  Assigned ${sorted[0].name} as Mage`);

        // Update others as Warrior
        for (let i = 1; i < sorted.length; i++) {
          await Player.findByIdAndUpdate(sorted[i]._id, { 
            characterClass: 'Warrior', 
            isDominant: false 
          });
          console.log(`  Assigned ${sorted[i].name} as Warrior`);
        }
      } else {
        // Only one player? Default to Mage
        await Player.findByIdAndUpdate(players[0]._id, { 
          characterClass: 'Mage', 
          isDominant: true 
        });
        console.log(`  Single player ${players[0].name} assigned as Mage`);
      }
    }

    console.log('Player roles updated successfully');
    process.exit(0);
  } catch (err) {
    console.error('Update failed:', err);
    process.exit(1);
  }
};

fixPlayerRoles();
