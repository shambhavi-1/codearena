import mongoose, { Schema, Document } from 'mongoose';

export interface ITeam extends Document {
  tournamentId: mongoose.Types.ObjectId;
  name: string;
  teamCode: string;
  color: string;
  score: number;
  tokens: number;
  rank?: number;
  bossDamage: number;
  killingBlow: boolean;
  relic?: 'arcane_supremacy' | 'blade_of_execution' | null;
  relicUsed: boolean;
  shieldActive: boolean;
  revealedHints: string[];
  createdAt: Date;
}

const TeamSchema: Schema = new Schema({
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true },
  name: { type: String, required: true },
  teamCode: { type: String, required: true, unique: true },
  color: { type: String },
  score: { type: Number, default: 0 },
  tokens: { type: Number, default: 0 },
  rank: { type: Number },
  bossDamage: { type: Number, default: 0 },
  killingBlow: { type: Boolean, default: false },
  relic: { type: String, default: null },
  relicUsed: { type: Boolean, default: false },
  shieldActive: { type: Boolean, default: false },
  revealedHints: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ITeam>('Team', TeamSchema);
