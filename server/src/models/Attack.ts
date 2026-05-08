import mongoose, { Schema, Document } from 'mongoose';

export interface IAttack extends Document {
  tournamentId: mongoose.Types.ObjectId;
  round: number;
  attackerTeamId: mongoose.Types.ObjectId;
  attackerPlayerId: mongoose.Types.ObjectId;
  targetTeamId: mongoose.Types.ObjectId;
  attackType: string;
  isCombo: boolean;
  comboType?: string;
  isBossAttack: boolean;
  tokensSpent: number;
  wasBlocked: boolean;
  wasDodged: boolean;
  reflected: boolean;
  effectStart: Date;
  effectEnd?: Date;
  effectDurationMs?: number;
  firedAt: Date;
}

const AttackSchema: Schema = new Schema({
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true },
  round: { type: Number },
  attackerTeamId: { type: Schema.Types.ObjectId, ref: 'Team' },
  attackerPlayerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  targetTeamId: { type: Schema.Types.ObjectId, ref: 'Team' },
  attackType: { type: String, required: true },
  isCombo: { type: Boolean, default: false },
  comboType: { type: String },
  isBossAttack: { type: Boolean, default: false },
  tokensSpent: { type: Number, default: 0 },
  wasBlocked: { type: Boolean, default: false },
  wasDodged: { type: Boolean, default: false },
  reflected: { type: Boolean, default: false },
  effectStart: { type: Date, default: Date.now },
  effectEnd: { type: Date },
  effectDurationMs: { type: Number },
  firedAt: { type: Date, default: Date.now },
});

export default mongoose.model<IAttack>('Attack', AttackSchema);
