import mongoose, { Schema, Document } from 'mongoose';

export interface ITournament extends Document {
  name: string;
  status: 'setup' | 'r1a_active' | 'r1a_ended' | 'r1b_active' | 'r1b_ended' | 'reveal' | 'r2_active' | 'r2_ended' | 'r3_active' | 'r3_ended' | 'finished';
  currentRound: number;
  currentPhase: 'A' | 'B' | null;
  r1aStart?: Date;
  r1aEnd?: Date;
  r1bStart?: Date;
  r1bEnd?: Date;
  r2Start?: Date;
  r2End?: Date;
  r3Start?: Date;
  r3End?: Date;
  isPaused: boolean;
  finaleMode: boolean;
  createdAt: Date;
}

const TournamentSchema: Schema = new Schema({
  name: { type: String, required: true },
  status: { type: String, default: 'setup' },
  currentRound: { type: Number, default: 0 },
  currentPhase: { type: String, default: null },
  r1aStart: Date,
  r1aEnd: Date,
  r1bStart: Date,
  r1bEnd: Date,
  r2Start: Date,
  r2End: Date,
  r3Start: Date,
  r3End: Date,
  isPaused: { type: Boolean, default: false },
  finaleMode: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ITournament>('Tournament', TournamentSchema);
