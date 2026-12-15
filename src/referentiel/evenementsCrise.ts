import { CrisisEvent } from '../modeles/conduiteTypes';

export const CRISIS_EVENTS: CrisisEvent[] = [
  {
    id: 'gendarmerie',
    title: 'CONTRÔLE GENDARMERIE',
    subtitle: 'Présentez vos documents obligatoires avant la fin du chrono.',
    durationSeconds: 25,
    targetModal: 'papers',
    actionLabel: 'OUVRIR PAPIERS & CABINE',
    rewardPoints: 2,
    penaltyPoints: -8,
  },
  {
    id: 'straps',
    title: 'ALERTE ARRIMAGE PALETTES',
    subtitle: 'Capteur de tension : vérifiez les sangles et le chargement.',
    durationSeconds: 25,
    targetModal: 'cargo',
    actionLabel: 'CONTRÔLER CHARGEMENT',
    rewardPoints: 2,
    penaltyPoints: -8,
  },
  {
    id: 'traffic',
    title: 'BOUCHON & TRAVAUX AUTOROUTE',
    subtitle: 'Ralentissement dense : le chrono continue de tourner.',
    durationSeconds: 20,
    targetModal: 'rest',
    actionLabel: 'PLANIFIER UN ARRÊT',
    rewardPoints: 1,
    penaltyPoints: -5,
  },
];