import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  tournamentId?: mongoose.Types.ObjectId;
  round: number;
  phase?: 'A' | 'B' | null;
  category: 'python' | 'c' | 'html' | 'sql' | 'iq' | 'spatial' | 'cipher';
  questionType: 'mcq' | 'code' | 'fragment' | 'support_puzzle' | 'challenge';
  difficulty: number;
  title?: string;
  prompt: string;
  mageFragment?: string;
  warriorFragment?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  starterCode?: string;
  testCases?: { input: any; expectedOutput: any }[];
  correctAnswer: string;
  basePoints: number;
  hintText?: string;
  hintText2?: string;
  hintIsFalse: boolean;
  challengeNumber?: number;
  challengeStep?: number;
  mageRolePrompt?: string;
  warriorRolePrompt?: string;
  query?: string;
  csvData?: string;
  tableData?: { name?: string; columns: string[]; rows: any[][] };
  sortOrder: number;
  createdAt: Date;
}

const QuestionSchema: Schema = new Schema({
  tournamentId: { type: Schema.Types.ObjectId, ref: 'Tournament' },
  round: { type: Number, required: true },
  phase: { type: String },
  category: { type: String },
  questionType: { type: String, required: true },
  difficulty: { type: Number, default: 1 },
  title: { type: String },
  prompt: { type: String, required: true },
  mageFragment: { type: String },
  warriorFragment: { type: String },
  optionA: { type: String },
  optionB: { type: String },
  optionC: { type: String },
  optionD: { type: String },
  starterCode: { type: String },
  testCases: [{ input: Schema.Types.Mixed, expectedOutput: Schema.Types.Mixed }],
  correctAnswer: { type: String, required: true },
  basePoints: { type: Number, default: 10 },
  hintText: { type: String },
  hintText2: { type: String },
  hintIsFalse: { type: Boolean, default: false },
  challengeNumber: { type: Number },
  challengeStep: { type: Number },
  mageRolePrompt: { type: String },
  warriorRolePrompt: { type: String },
  query: { type: String },
  csvData: { type: String },
  tableData: {
    name: { type: String },
    columns: [{ type: String }],
    rows: { type: Schema.Types.Mixed }
  },
  sortOrder: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IQuestion>('Question', QuestionSchema);
