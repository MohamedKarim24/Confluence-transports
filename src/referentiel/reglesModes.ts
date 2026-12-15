import { GameMode, ModeConfig } from '../modeles/conduiteTypes';

export const MODE_CONFIGS: Record<GameMode, ModeConfig> = {
  standard: {
    id: 'standard',
    badge: 'MODE STANDARD',
    title: 'NOUVELLE TOURNÉE',
    subtitle: '08h30 cumulées • 2 cycles RSE • Crises actives',
    targetTotalMinutes: 510, // 8h30
    fatigueDrainPerSimMinute: 0.14,
    crisisChancePerSimMinute: 0.045,
    allowScorePenalties: true,
    failOnRseViolation: false,
    minPassScore: 75,
  },
  training: {
    id: 'training',
    badge: 'TUTORIEL GUIDÉ',
    title: 'MODE ENTRAÎNEMENT',
    subtitle: 'Chef de Parc pas-à-pas • Zéro pénalité • Arrêt RSE auto',
    targetTotalMinutes: 300, // 5h00 d'apprentissage
    fatigueDrainPerSimMinute: 0.10,
    crisisChancePerSimMinute: 0,
    allowScorePenalties: false,
    failOnRseViolation: false,
    minPassScore: 0,
  },
  challenge: {
    id: 'challenge',
    badge: 'HAUTE TENSION',
    title: 'MODE DÉFI JURY',
    subtitle: 'Anomalie cachée • Score >= 90 • 0 infraction RSE',
    targetTotalMinutes: 360, // 6h00
    fatigueDrainPerSimMinute: 0.18,
    crisisChancePerSimMinute: 0.08,
    allowScorePenalties: true,
    failOnRseViolation: true,
    minPassScore: 90,
  },
};