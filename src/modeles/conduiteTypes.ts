export type GameMode = 'standard' | 'training' | 'challenge';

export type ActiveModal =
  | null
  | 'fatigue'
  | 'crisis'
  | 'inspection'
  | 'rest'
  | 'cargo'
  | 'papers'
  | 'debrief';

export interface ScoreLogEntry {
  id: string;
  delta: number;
  label: string;
  timestampMinutes: number;
}

export interface InspectionPoint {
  id: 'tires' | 'lights' | 'mirrors' | 'extinguisher' | 'vest';
  label: string;
  description: string;
  hasAnomalyInChallenge?: boolean;
  anomalyLabel?: string;
  fixActionLabel?: string;
}

export interface CrisisEvent {
  id: 'gendarmerie' | 'straps' | 'traffic';
  title: string;
  subtitle: string;
  durationSeconds: number;
  targetModal: 'papers' | 'cargo' | 'rest';
  actionLabel: string;
  rewardPoints: number;
  penaltyPoints: number;
}

export interface ModeConfig {
  id: GameMode;
  badge: string;
  title: string;
  subtitle: string;
  targetTotalMinutes: number;
  fatigueDrainPerSimMinute: number;
  crisisChancePerSimMinute: number;
  allowScorePenalties: boolean;
  failOnRseViolation: boolean;
  minPassScore: number;
}