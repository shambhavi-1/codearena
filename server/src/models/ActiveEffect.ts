import mongoose, { Schema, Document } from 'mongoose';

export interface IActiveEffect extends Document {
  tournamentId: mongoose.Types.ObjectId;
  targetTeamId: mongoose.Types.ObjectId;
  targetPlayerId?: mongoose.Types.ObjectId;
  effectType: string;
  startsAt: Date;
  expiresAt: Date;
  meta?: Record<string, any>;
  cleared: boolean;
  clearedAt?: Date;
}

const ActiveEffectSchema: Schema = new Schema({
  tournamentId:   { type: Schema.Types.ObjectId, ref: 'Tournament', required: true },
  targetTeamId:   { type: Schema.Types.ObjectId, ref: 'Team',       required: true },
  targetPlayerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  effectType:     { type: String, required: true },
  // cursed_keymap | execution_halt | mirror_logic | logical_fallacy
  // puzzle_lock   | hint_poison    | blind_oracle  | memory_wipe
  startsAt:   { type: Date, default: Date.now },
  expiresAt:  { type: Date, required: true },
  meta:       { type: Schema.Types.Mixed },
  cleared:    { type: Boolean, default: false },
  clearedAt:  { type: Date },
});

// Index for fast lookup of active effects on a team
ActiveEffectSchema.index({ targetTeamId: 1, expiresAt: 1, cleared: 1 });

export default mongoose.model<IActiveEffect>('ActiveEffect', ActiveEffectSchema);
