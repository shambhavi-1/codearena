import mongoose, { Schema, Document } from 'mongoose';

export interface IBossState extends Document {
  tournamentId: mongoose.Types.ObjectId;
  hp: number;
  maxHp: number;
  ragePhase: number;
  isDead: boolean;
  killedAt?: Date;
  killingTeamId?: mongoose.Types.ObjectId;
  killingRole?: 'Mage' | 'Warrior';
  tokenDrainActive: boolean;
  tokenDrainUntil?: Date;
  updatedAt: Date;
}

const BossStateSchema: Schema = new Schema({
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true, unique: true },
  hp: { type: Number, default: 50000 },
  maxHp: { type: Number, default: 50000 },
  ragePhase: { type: Number, default: 0 },
  isDead: { type: Boolean, default: false },
  killedAt: Date,
  killingTeamId: { type: Schema.Types.ObjectId, ref: 'Team' },
  killingRole: { type: String },
  tokenDrainActive: { type: Boolean, default: false },
  tokenDrainUntil: Date,
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model<IBossState>('BossState', BossStateSchema);
