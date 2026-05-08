import mongoose, { Schema, Document } from 'mongoose';

export interface IAttempt extends Document {
  questionId: mongoose.Types.ObjectId;
  playerId: mongoose.Types.ObjectId;
  teamId: mongoose.Types.ObjectId;
  tournamentId: mongoose.Types.ObjectId;
  answer: string;
  isCorrect: boolean;
  pointsEarned: number;
  tokensEarned: number;
  bossDamage: number;
  timeTakenMs: number;
  submittedAt: Date;
}

const AttemptSchema: Schema = new Schema({
  questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true },
  answer: { type: String },
  isCorrect: { type: Boolean },
  pointsEarned: { type: Number, default: 0 },
  tokensEarned: { type: Number, default: 0 },
  bossDamage: { type: Number, default: 0 },
  timeTakenMs: { type: Number },
  submittedAt: { type: Date, default: Date.now },
});

export default mongoose.model<IAttempt>('Attempt', AttemptSchema);
