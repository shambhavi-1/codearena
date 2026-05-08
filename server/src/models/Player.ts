import mongoose, { Schema, Document } from 'mongoose';

export interface IPlayer extends Document {
  teamId: mongoose.Types.ObjectId;
  tournamentId: mongoose.Types.ObjectId;
  name: string;
  socketId?: string;
  connected: boolean;
  r1aScore: number;
  r1aPythonScore: number;
  r1aCScore: number;
  r1aHtmlScore: number;
  r1aSqlScore: number;
  r1aIqScore: number;
  r1bScore: number;
  r2Score: number;
  r3Score: number;
  totalScore: number;
  characterClass?: 'Mage' | 'Warrior';
  isDominant: boolean;
  energy: number;
  hearts: number;
  tokensEarned: number;
  tokensSpent: number;
  lastAttackAt?: Date;
  createdAt: Date;
}

const PlayerSchema: Schema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true },
  name: { type: String, required: true },
  socketId: { type: String },
  connected: { type: Boolean, default: false },
  r1aScore: { type: Number, default: 0 },
  r1aPythonScore: { type: Number, default: 0 },
  r1aCScore: { type: Number, default: 0 },
  r1aHtmlScore: { type: Number, default: 0 },
  r1aSqlScore: { type: Number, default: 0 },
  r1aIqScore: { type: Number, default: 0 },
  r1bScore: { type: Number, default: 0 },
  r2Score: { type: Number, default: 0 },
  r3Score: { type: Number, default: 0 },
  totalScore: { type: Number, default: 0 },
  characterClass: { type: String },
  isDominant: { type: Boolean, default: false },
  energy: { type: Number, default: 50 },
  hearts: { type: Number, default: 10 },
  tokensEarned: { type: Number, default: 0 },
  tokensSpent: { type: Number, default: 0 },
  lastAttackAt: Date,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IPlayer>('Player', PlayerSchema);
